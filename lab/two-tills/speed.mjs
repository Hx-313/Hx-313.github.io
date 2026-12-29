// How many orders the final version saves per second, and what one index does to a slow report.
// The shop runs in its own process. The simulated card payment is switched off here.
import { Agent, request } from 'node:http';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { start, TOKENS } from './failures.mjs';
import { fillStock, openDatabase } from './shop.mjs';

const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
const at = (sorted, share) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))];
const round = (value, digits = 1) => Number(value.toFixed(digits));

function post(agent, url) {
  const body = JSON.stringify({ id: randomUUID(), sku: 'burger', qty: 1, soldAt: Date.now() });
  return new Promise((done, fail) => {
    const started = performance.now();
    const req = request(`${url}/orders`, { agent, method: 'POST', headers: { 'content-type': 'application/json', 'content-length': body.length, authorization: `Bearer ${TOKENS.A}` } }, (res) => {
      res.resume();
      res.on('end', () => (res.statusCode === 200 ? done(performance.now() - started) : fail(new Error(`answer ${res.statusCode}`))));
    });
    req.on('error', fail);
    req.end(body);
  });
}

async function load(url, tills, ms) {
  const agent = new Agent({ keepAlive: true, maxSockets: tills });
  const times = [];
  const began = performance.now();
  await Promise.all(Array.from({ length: tills }, async () => {
    while (performance.now() - began < ms) times.push(await post(agent, url));
  }));
  const seconds = (performance.now() - began) / 1000;
  agent.destroy();
  times.sort((a, b) => a - b);
  return { perSecond: times.length / seconds, p50: at(times, 0.5), p95: at(times, 0.95), p99: at(times, 0.99) };
}

export async function measureOrders({ levels = [1, 10, 50], rounds = 3, ms = 1500 } = {}) {
  const results = [];
  for (const sync of ['FULL', 'NORMAL']) {
    const folder = mkdtempSync(join(tmpdir(), 'two-tills-'));
    const file = join(folder, 'shop.db');
    const db = openDatabase(file, { sync });
    fillStock(db, [{ sku: 'burger', price: 900, left: 100_000_000 }]);
    db.close();
    const { child, ended, said } = await start('shop', { file, sync, version: 'final', tokens: TOKENS, paymentMs: 0 });
    await load(said.url, 10, 500); // warm up
    for (const tills of levels) {
      const runs = [];
      for (let i = 0; i < rounds; i += 1) runs.push(await load(said.url, tills, ms));
      const pick = (key) => round(middle(runs.map((run) => run[key])), key === 'perSecond' ? 0 : 1);
      const spread = runs.map((run) => Math.round(run.perSecond));
      results.push({ sync, tills, perSecond: pick('perSecond'), p50: pick('p50'), p95: pick('p95'), p99: pick('p99'), lowest: Math.min(...spread), highest: Math.max(...spread) });
    }
    child.kill();
    await ended;
    rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  }
  return results;
}

// "What did till A sell today?" asked of a million old orders, before and after adding an index.
export function measureReport({ rows = 1_000_000, tills = 20, days = 365, repeats = 15 } = {}) {
  const folder = mkdtempSync(join(tmpdir(), 'two-tills-'));
  const db = openDatabase(join(folder, 'shop.db'), { sync: 'NORMAL' });
  const day = 24 * 60 * 60 * 1000;
  const now = Date.now();
  const add = db.prepare('INSERT INTO orders (id, till, sku, qty, total, status, sold_at, received_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  db.exec('BEGIN');
  for (let i = 0; i < rows; i += 1) {
    const when = now - Math.floor((days * day * (rows - i)) / rows);
    add.run(`order-${i}`, `till-${i % tills}`, 'burger', 1, 900, 'accepted', when, when);
  }
  db.exec('COMMIT');

  const query = "SELECT count(*) AS orders, sum(total) AS total FROM orders WHERE till = 'till-1' AND received_at >= ?";
  const ask = () => {
    const report = db.prepare(query);
    report.get(now - day);
    const times = [];
    let answer;
    for (let i = 0; i < repeats; i += 1) {
      const started = performance.now();
      answer = report.get(now - day);
      times.push(performance.now() - started);
    }
    return { ms: round(middle(times), 3), plan: db.prepare(`EXPLAIN QUERY PLAN ${query}`).all(now - day).map((step) => step.detail).join('; '), orders: answer.orders };
  };
  const before = ask();
  const started = performance.now();
  db.exec('CREATE INDEX orders_by_till ON orders (till, received_at)');
  const buildMs = Math.round(performance.now() - started);
  const after = ask();
  db.close();
  rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  if (before.orders !== after.orders) throw new Error('the index changed the answer');
  return { rows, before, after, buildMs };
}
