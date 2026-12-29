// A till. In the final version every sale is written to the till's own database before anything is sent,
// with an order number the till made up itself, so it can be sent again safely after any failure.
import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });

export function openTill({ name, token = '', url, file = ':memory:', version = 'final', timeoutMs = 1000, clock = Date.now }) {
  const saved = version === 'final' ? new DatabaseSync(file) : null;
  saved?.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS sales (
      n INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT NOT NULL UNIQUE,
      sku TEXT NOT NULL, qty INTEGER NOT NULL, sold_at INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'waiting'
    );
  `);
  let memory = []; // first version: waiting sales live in memory only

  const waiting = () => (saved
    ? saved.prepare("SELECT id, sku, qty, sold_at AS soldAt FROM sales WHERE status = 'waiting' ORDER BY n").all()
    : [...memory]);

  function settle(sale, status) {
    if (saved) saved.prepare('UPDATE sales SET status = ? WHERE id = ?').run(status, sale.id);
    else memory = memory.filter((other) => other !== sale);
  }

  async function send(sale, extra = {}) {
    const response = await fetch(`${url}/orders`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ till: name, ...sale, ...extra }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const body = await response.json();
    if (response.status >= 500) throw new Error('shop busy');
    return { code: response.status, ...body };
  }

  return {
    name,
    send,
    waiting,
    moveTo(next) { url = next; },
    sell({ sku = 'burger', qty = 1, price = 900 } = {}) {
      const sale = { sku, qty, soldAt: clock() };
      if (saved) {
        sale.id = randomUUID();
        saved.prepare('INSERT INTO sales (id, sku, qty, sold_at) VALUES (?, ?, ?, ?)').run(sale.id, sku, qty, sale.soldAt);
      } else {
        sale.total = price * qty;
        memory.push(sale);
      }
      return sale;
    },
    // One pass over everything not confirmed yet. A failure leaves the sale waiting for the next pass.
    async sync() {
      for (const sale of waiting()) {
        let result;
        try { result = await send(sale); } catch { return false; }
        settle(sale, result.status ?? 'refused');
      }
      return true;
    },
    async syncUntilDone({ tries = 12, pauseMs = 15 } = {}) {
      for (let attempt = 0; attempt < tries; attempt += 1) {
        if (await this.sync()) return true;
        await wait(Math.min(pauseMs * 2 ** attempt, 250) * (0.5 + Math.random() / 2));
      }
      return false;
    },
    // Sales the shop could not fill. Staff have to speak to the customer.
    needsStaff: () => (saved ? saved.prepare("SELECT count(*) AS n FROM sales WHERE status = 'sold-out'").get().n : 0),
    close: () => saved?.close(),
  };
}
