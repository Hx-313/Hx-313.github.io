// Runs the whole lab and writes the numbers the portfolio page shows. Takes a little over a minute.
//   node lab/two-tills/run.mjs             everything
//   node lab/two-tills/run.mjs orders      one part: failures, orders, report or incident
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { cpus, totalmem } from 'node:os';
import { runFailures } from './failures.mjs';
import { runIncident } from './incident.mjs';
import { measureOrders, measureReport } from './speed.mjs';

const OUT = new URL('../../src/data/twoTillsLab.json', import.meta.url);

// One part at a time, so nothing else competes for the machine while speed is measured.
const PARTS = {
  failures: async () => ({ failures: await runFailures() }),
  orders: async () => ({ orders: await measureOrders() }),
  report: async () => ({ report: measureReport() }),
  incident: async () => {
    const [incident, afterFix] = await Promise.all([runIncident(), runIncident({ report: 'reading', totalMs: 20000 })]);
    return { incident, afterFix };
  },
};

const asked = process.argv.slice(2);
const names = asked.length ? asked : Object.keys(PARTS);
let results = asked.length && existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {};
for (const name of names) {
  const part = await PARTS[name]();
  console.dir(part, { depth: 4 });
  results = { ...results, ...part };
}

writeFileSync(OUT, `${JSON.stringify({
  ...results,
  ranOn: new Date().toISOString().slice(0, 10),
  machine: { cpu: cpus()[0].model.trim(), cores: cpus().length, memoryGb: Math.round(totalmem() / 2 ** 30), node: process.version, system: process.platform },
}, null, 2)}\n`);
