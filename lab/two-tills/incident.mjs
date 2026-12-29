// A practice incident, run for real: two tills keep selling while someone starts a badly written report.
// The alert and the response follow a script, so the times show how the system behaves, not a person.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { start, TOKENS } from './failures.mjs';
import { countShop, fillStock, openDatabase } from './shop.mjs';
import { openTill } from './till.mjs';

const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
export const TARGET = { share: 0.99, withinMs: 300, windowMs: 2000 };

export async function runIncident({ report = 'locking', reportAt = 8000, readingTheLogMs = 5000, totalMs = 28000 } = {}) {
  const folder = mkdtempSync(join(tmpdir(), 'two-tills-'));
  const file = join(folder, 'shop.db');
  const db = openDatabase(file);
  fillStock(db, [{ sku: 'burger', price: 900, left: 100_000 }]);
  const shop = await start('shop', { file, version: 'final', tokens: TOKENS, logOrders: true });
  const busy = [];
  shop.child.stdout.on('data', (data) => {
    for (const line of String(data).split('\n')) if (line.includes('"code":503')) busy.push(JSON.parse(line).log);
  });

  const began = performance.now();
  const clock = () => Math.round(performance.now() - began);
  const sales = []; // { at, confirmedAt }
  const events = [];
  const note = (id, extra = {}) => events.push({ id, at: clock(), ...extra });
  let selling = true;

  const runTill = async (name) => {
    const till = openTill({ name, token: TOKENS[name], url: shop.said.url, timeoutMs: 1000 });
    const open = new Map();
    const seller = (async () => {
      while (selling) {
        const sale = { at: clock() };
        sales.push(sale);
        open.set(till.sell().id, sale);
        await wait(200);
      }
    })();
    const sender = (async () => {
      while (selling || till.waiting().length) {
        await till.sync();
        const left = new Set(till.waiting().map(({ id }) => id));
        for (const [id, sale] of open) if (!left.has(id)) { sale.confirmedAt = clock(); open.delete(id); }
        await wait(50);
      }
    })();
    await Promise.all([seller, sender]);
    till.close();
  };

  // Share of recent sales confirmed in time. A sale still inside its 300 ms is not judged yet.
  const health = () => {
    const now = clock();
    const recent = sales.filter(({ at }) => at > now - TARGET.windowMs - TARGET.withinMs && at <= now - TARGET.withinMs);
    const good = recent.filter(({ at, confirmedAt }) => confirmedAt !== undefined && confirmedAt - at <= TARGET.withinMs);
    return { share: recent.length ? good.length / recent.length : 1, waiting: sales.filter((sale) => sale.confirmedAt === undefined).length };
  };

  let reportProcess;
  let mostWaiting = 0;
  let lowestShare = 1;
  const operator = (async () => {
    let bad = 0;
    let alerted = false;
    let stopped = false;
    let drained = false;
    let recovered = false;
    while (clock() < totalMs) {
      await wait(250);
      if (!reportProcess && clock() >= reportAt) {
        reportProcess = spawn(process.execPath, ['--no-warnings', fileURLToPath(new URL('./report.mjs', import.meta.url)), file, report], { stdio: ['ignore', 'pipe', 'inherit'] });
        await new Promise((done) => { reportProcess.stdout.once('data', done); });
        note('report-started');
      }
      const { share, waiting } = health();
      mostWaiting = Math.max(mostWaiting, waiting);
      lowestShare = Math.min(lowestShare, share);
      bad = share < TARGET.share ? bad + 1 : 0;
      if (!alerted && bad >= 2) {
        alerted = true;
        note('alert', { waiting });
        setTimeout(() => { reportProcess.kill(); stopped = true; note('report-stopped', { waiting: health().waiting }); }, readingTheLogMs);
      }
      if (stopped && !drained && waiting <= 2) { drained = true; note('caught-up'); }
      if (stopped && !recovered && share >= TARGET.share) { recovered = true; note('healthy'); }
    }
    selling = false;
  })();
  await Promise.all([runTill('A'), runTill('B'), operator]);

  reportProcess.kill();
  shop.child.kill();
  await shop.ended;
  const saved = countShop(db);
  db.close();
  rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  const late = sales.filter(({ at, confirmedAt }) => confirmedAt - at > TARGET.withinMs);
  return {
    report, target: TARGET, events, sold: sales.length, saved: saved.accepted, tickets: saved.tickets,
    lost: sales.length - saved.accepted, late: late.length, mostWaiting, lowestShare,
    longestWaitMs: Math.max(...sales.map(({ at, confirmedAt }) => confirmedAt - at)),
    busyAnswers: busy.length, reason: busy[0]?.reason ?? null,
  };
}
