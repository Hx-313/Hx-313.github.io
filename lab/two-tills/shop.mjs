// The shop: one small server with one database. Tills send orders, the kitchen screen reads tickets.
// It comes in two versions so the fixes can be measured:
//   'first'  the obvious way to write it. Check the stock, take the payment, then save.
//   'final'  the same shop after the failures in failures.mjs were found and fixed.
import { createServer } from 'node:http';
import { randomUUID, timingSafeEqual } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const MAX_BODY = 2048;
const ID = /^[0-9a-f-]{36}$/;
const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });

export const MENU = [
  { sku: 'burger', price: 900, left: 100 },
  { sku: 'fries', price: 350, left: 100 },
];

export function openDatabase(file, { lockWaitMs = 100, sync = 'FULL' } = {}) {
  const db = new DatabaseSync(file, { timeout: lockWaitMs });
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = ${sync === 'NORMAL' ? 'NORMAL' : 'FULL'};
    CREATE TABLE IF NOT EXISTS stock (sku TEXT PRIMARY KEY, price INTEGER NOT NULL, left INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS orders (
      seq INTEGER PRIMARY KEY AUTOINCREMENT,
      id TEXT NOT NULL UNIQUE,
      till TEXT NOT NULL,
      sku TEXT NOT NULL,
      qty INTEGER NOT NULL,
      total INTEGER NOT NULL,
      status TEXT NOT NULL,
      sold_at INTEGER NOT NULL,
      received_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS tickets (
      seq INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL UNIQUE,
      sold_at INTEGER NOT NULL
    );
  `);
  return db;
}

export function fillStock(db, menu = MENU) {
  const add = db.prepare('INSERT OR REPLACE INTO stock (sku, price, left) VALUES (?, ?, ?)');
  for (const { sku, price, left } of menu) add.run(sku, price, left);
}

function readBody(req) {
  return new Promise((done, fail) => {
    let text = '';
    req.on('data', (chunk) => {
      text += chunk;
      if (text.length > MAX_BODY) { fail(new Error('too large')); req.destroy(); }
    });
    req.on('end', () => { try { done(JSON.parse(text)); } catch { fail(new Error('not JSON')); } });
    req.on('error', fail);
  });
}

function tillFor(req, tokens) {
  const given = Buffer.from((req.headers.authorization ?? '').replace(/^Bearer /, ''));
  for (const [till, token] of Object.entries(tokens)) {
    const known = Buffer.from(token);
    if (known.length === given.length && timingSafeEqual(known, given)) return till;
  }
  return null;
}

/**
 * @param {object} options
 * @param {'first'|'final'} options.version
 * @param {Record<string, string>} options.tokens till name -> secret, used by the final version
 * @param {number} options.paymentMs how long taking the payment takes
 * @param {(step: string) => void} options.onStep called between writes, so a test can crash the shop there
 * @param {(entry: object) => void} options.log one structured line per order
 */
export function createShop({ db, version = 'final', tokens = {}, paymentMs = 5, onStep = () => {}, log = () => {} }) {
  const sql = {
    item: db.prepare('SELECT price, left FROM stock WHERE sku = ?'),
    setLeft: db.prepare('UPDATE stock SET left = ? WHERE sku = ?'),
    take: db.prepare('UPDATE stock SET left = left - ? WHERE sku = ? AND left >= ?'),
    order: db.prepare('SELECT till, sku, qty, total, status FROM orders WHERE id = ?'),
    addOrder: db.prepare('INSERT INTO orders (id, till, sku, qty, total, status, sold_at, received_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'),
    addTicket: db.prepare('INSERT INTO tickets (order_id, sold_at) VALUES (?, ?)'),
    ticketsAfter: db.prepare('SELECT seq, order_id AS orderId FROM tickets WHERE seq > ? ORDER BY seq LIMIT 200'),
  };
  let unseen = []; // first version only: tickets waiting in memory for the kitchen screen

  async function placeFirst(body) {
    const item = sql.item.get(body.sku);
    if (!item || item.left < body.qty) return [200, { status: 'sold-out' }];
    if (paymentMs) await wait(paymentMs);
    const id = randomUUID();
    sql.setLeft.run(item.left - body.qty, body.sku);
    onStep('stock-saved');
    sql.addOrder.run(id, body.till ?? 'unknown', body.sku, body.qty, body.total, 'accepted', body.soldAt, Date.now());
    sql.addTicket.run(id, body.soldAt);
    unseen.push({ orderId: id, soldAt: body.soldAt });
    return [200, { status: 'accepted', total: body.total }];
  }

  async function placeFinal(body, till) {
    const { id, sku, qty, soldAt } = body;
    if (!ID.test(id ?? '') || typeof sku !== 'string' || !Number.isInteger(qty) || qty < 1 || qty > 50 || !Number.isInteger(soldAt)) {
      return [400, { error: 'bad order' }];
    }
    const item = sql.item.get(sku);
    if (!item) return [400, { error: 'unknown item' }];
    if (paymentMs) await wait(paymentMs);

    // Everything below happens completely or not at all.
    db.exec('BEGIN IMMEDIATE');
    try {
      const known = sql.order.get(id);
      if (known) {
        db.exec('COMMIT');
        const same = known.till === till && known.sku === sku && known.qty === qty;
        return same ? [200, { status: known.status, total: known.total, repeated: true }] : [409, { error: 'order number already used' }];
      }
      const accepted = sql.take.run(qty, sku, qty).changes === 1;
      onStep('stock-saved');
      const status = accepted ? 'accepted' : 'sold-out';
      const total = item.price * qty; // the shop's price, never the till's
      sql.addOrder.run(id, till, sku, qty, total, status, soldAt, Date.now());
      if (accepted) sql.addTicket.run(id, soldAt);
      db.exec('COMMIT');
      return [200, { status, total }];
    } catch (error) {
      if (db.isTransaction) db.exec('ROLLBACK');
      throw error;
    }
  }

  function kitchen(url) {
    if (version === 'final') return sql.ticketsAfter.all(Number(url.searchParams.get('after')) || 0);
    const tickets = unseen.sort((a, b) => a.soldAt - b.soldAt);
    unseen = [];
    return tickets;
  }

  const server = createServer(async (req, res) => {
    const started = performance.now();
    const url = new URL(req.url, 'http://shop.localhost');
    const answer = (code, body) => {
      if (!res.destroyed) res.writeHead(code, { 'content-type': 'application/json' }).end(JSON.stringify(body));
    };
    let till = null;
    if (version === 'final') {
      till = tillFor(req, tokens);
      if (!till) return answer(401, { error: 'unknown device' });
      // The kitchen screen only reads tickets; tills only send orders.
      if ((till === 'kitchen') !== (url.pathname === '/kitchen')) return answer(403, { error: 'not allowed' });
    }
    if (req.method === 'GET' && url.pathname === '/kitchen') return answer(200, kitchen(url));
    if (req.method !== 'POST' || url.pathname !== '/orders') return answer(404, { error: 'not found' });

    let body;
    try { body = await readBody(req); } catch { return answer(400, { error: 'bad order' }); }
    try {
      const [code, result] = version === 'final' ? await placeFinal(body, till) : await placeFirst(body);
      answer(code, result);
      log({ order: body.id, till, code, status: result.status ?? result.error, repeated: result.repeated ?? false, ms: Math.round(performance.now() - started) });
    } catch (error) {
      // The till keeps the order and tries again, so a busy database costs time, not orders.
      answer(503, { error: 'try again' });
      log({ order: body.id, till, code: 503, reason: error.message, ms: Math.round(performance.now() - started) });
    }
    return undefined;
  });

  return {
    listen: () => new Promise((done) => { server.listen(0, '127.0.0.1', () => done(`http://127.0.0.1:${server.address().port}`)); }),
    close: () => new Promise((done) => { server.close(done); server.closeAllConnections(); }),
  };
}

// What the database says happened. Every check in the lab counts from here, not from what a till believes.
export function countShop(db) {
  const one = (query) => Object.values(db.prepare(query).get())[0] ?? 0;
  return {
    accepted: one("SELECT count(*) FROM orders WHERE status = 'accepted'"),
    soldUnits: one("SELECT sum(qty) FROM orders WHERE status = 'accepted'"),
    tickets: one('SELECT count(*) FROM tickets'),
    left: one('SELECT sum(left) FROM stock'),
    wrongPrice: one("SELECT count(*) FROM orders o JOIN stock s USING (sku) WHERE o.status = 'accepted' AND o.total <> s.price * o.qty"),
  };
}
