// Twelve things that go wrong in a real shop. Each one is caused for real, against both versions, and
// counted from the database afterwards. `should` is the right number; the versions report what they got.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openNetwork } from './network.mjs';
import { countShop, createShop, fillStock, openDatabase } from './shop.mjs';
import { openTill } from './till.mjs';

// Made up for the lab. A real shop would issue one per device and keep it out of the code.
export const TOKENS = { A: 'lab-only-till-a', B: 'lab-only-till-b', kitchen: 'lab-only-kitchen' };
const PROCESS = fileURLToPath(new URL('./process.mjs', import.meta.url));

// Starts process.mjs and resolves with its first line of output.
export function start(kind, options) {
  const child = spawn(process.execPath, ['--no-warnings', PROCESS, kind, JSON.stringify(options)], { stdio: ['ignore', 'pipe', 'inherit'] });
  const ended = new Promise((done) => { child.once('exit', done); });
  return new Promise((done, fail) => {
    child.once('error', fail);
    child.stdout.once('data', (data) => done({ child, ended, said: JSON.parse(String(data).split('\n')[0]) }));
  });
}

async function withShop(version, { stock = 100, plan, ...options }, story) {
  const folder = mkdtempSync(join(tmpdir(), 'two-tills-'));
  const file = join(folder, 'shop.db');
  const db = openDatabase(file);
  fillStock(db, [{ sku: 'burger', price: 900, left: stock }]);
  const shop = createShop({ db, version, tokens: TOKENS, ...options });
  const network = await openNetwork(await shop.listen(), plan);
  const tills = [];
  const till = (name, more = {}) => {
    const opened = openTill({ name, token: TOKENS[name], url: network.url, version, ...more });
    tills.push(opened);
    return opened;
  };
  const kitchen = async (after = 0) => {
    const response = await fetch(`${network.url}/kitchen?after=${after}`, { headers: { authorization: `Bearer ${TOKENS.kitchen}` } });
    return response.json();
  };
  try {
    return await story({ db, file, folder, network, till, kitchen, count: () => countShop(db) });
  } finally {
    tills.forEach((opened) => opened.close());
    await network.close();
    await shop.close();
    db.close();
    rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  }
}

export const FAILURES = [
  { id: 'last-one', should: 1, run: (version) => withShop(version, { stock: 1 }, async ({ till, count }) => {
    const [a, b] = [till('A'), till('B')];
    a.sell(); b.sell();
    await Promise.all([a.syncUntilDone(), b.syncUntilDone()]);
    return count().accepted;
  }) },
  { id: 'lost-answer', should: 1, run: (version) => withShop(version, { plan: (n) => (n === 1 ? 'lose-answer' : 'ok') }, async ({ till, count }) => {
    const a = till('A');
    a.sell();
    await a.syncUntilDone();
    return count().accepted;
  }) },
  { id: 'slow-answer', should: 1, run: (version) => withShop(version, { plan: (n) => (n <= 2 ? 'slow:250' : 'ok') }, async ({ till, count }) => {
    const a = till('A', { timeoutMs: 120 });
    a.sell();
    await a.syncUntilDone();
    return count().accepted;
  }) },
  { id: 'five-copies', should: 1, run: (version) => withShop(version, { plan: () => 'copies:5' }, async ({ till, count }) => {
    const a = till('A');
    a.sell();
    await a.syncUntilDone();
    return count().accepted;
  }) },
  { id: 'offline-lunch', should: 20, run: (version) => withShop(version, {}, async ({ till, network, count }) => {
    const a = till('A');
    network.down = true;
    for (let i = 0; i < 20; i += 1) a.sell();
    await a.sync();
    network.down = false;
    await a.syncUntilDone();
    return count().accepted;
  }) },
  { id: 'till-crash', should: 3, run: (version) => withShop(version, {}, async ({ till, folder, count }) => {
    const file = join(folder, 'till.db');
    const { child, ended } = await start('till', { version, file, sales: 3 });
    child.kill('SIGKILL');
    await ended;
    const again = till('A', { file });
    await again.syncUntilDone();
    return count().accepted;
  }) },
  { id: 'shop-crash', should: 0, run: async (version) => {
    const folder = mkdtempSync(join(tmpdir(), 'two-tills-'));
    const file = join(folder, 'shop.db');
    const db = openDatabase(file);
    fillStock(db, [{ sku: 'burger', price: 900, left: 10 }]);
    const options = { file, version, tokens: TOKENS };
    const first = await start('shop', { ...options, crashAt: 'stock-saved' });
    const till = openTill({ name: 'A', token: TOKENS.A, url: first.said.url, version });
    till.sell();
    await till.sync();
    await first.ended;
    const second = await start('shop', options);
    till.moveTo(second.said.url);
    await till.syncUntilDone();
    const { left, soldUnits } = countShop(db);
    till.close();
    second.child.kill();
    await second.ended;
    db.close();
    rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
    return 10 - left - soldUnits; // stock that vanished without an order
  } },
  { id: 'both-offline', should: 1, run: (version) => withShop(version, { stock: 1 }, async ({ till, network }) => {
    const [a, b] = [till('A'), till('B')];
    network.down = true;
    a.sell(); b.sell();
    network.down = false;
    await a.syncUntilDone();
    await b.syncUntilDone();
    return a.needsStaff() + b.needsStaff();
  }) },
  { id: 'kitchen-offline', should: 5, run: (version) => withShop(version, { plan: (n) => (n === 6 ? 'lose-answer' : 'ok') }, async ({ till, kitchen }) => {
    const a = till('A');
    for (let i = 0; i < 5; i += 1) a.sell();
    await a.syncUntilDone();
    await kitchen().catch(() => []); // request 6: the shop answered, the screen never got it
    return (await kitchen()).length;
  }) },
  { id: 'wrong-clock', should: 0, run: (version) => withShop(version, {}, async ({ db, till, kitchen }) => {
    const a = till('A');
    const b = till('B', { clock: () => Date.now() - 60 * 60 * 1000 });
    for (const one of [a, b, a, b]) { one.sell(); await one.syncUntilDone(); }
    const arrived = db.prepare('SELECT order_id AS id FROM tickets ORDER BY seq').all();
    const shown = await kitchen();
    return shown.filter((ticket, i) => ticket.orderId !== arrived[i].id).length;
  }) },
  { id: 'changed-price', should: 0, run: (version) => withShop(version, {}, async ({ till, count }) => {
    const a = till('A');
    const sale = a.sell();
    await a.send(sale, { total: 1 });
    return count().wrongPrice;
  }) },
  { id: 'stranger', should: 0, run: (version) => withShop(version, {}, async ({ till, count }) => {
    const stranger = till('A', { token: 'guess' });
    await stranger.send(stranger.sell());
    return count().accepted;
  }) },
];

export async function runFailures(versions = ['first', 'final']) {
  const results = [];
  for (const { id, should, run } of FAILURES) {
    const result = { id, should };
    for (const version of versions) result[version] = await run(version);
    results.push(result);
  }
  return results;
}
