// Runs a shop or a till as its own process, so a test can really kill it.
//   node process.mjs shop '{"file":"shop.db","version":"final","crashAt":"stock-saved"}'
//   node process.mjs till '{"file":"till.db","version":"final","sales":3}'
import { createShop, openDatabase } from './shop.mjs';
import { openTill } from './till.mjs';

const [, , kind, json] = process.argv;
const options = JSON.parse(json);
const say = (message) => process.stdout.write(`${JSON.stringify(message)}\n`);

if (kind === 'shop') {
  const { file, crashAt, sync, lockWaitMs, logOrders, ...rest } = options;
  const db = openDatabase(file, { sync, lockWaitMs });
  const shop = createShop({
    db,
    ...rest,
    onStep: (step) => { if (step === crashAt) process.exit(9); },
    log: logOrders ? (entry) => say({ log: entry }) : undefined,
  });
  say({ url: await shop.listen() });
} else {
  const till = openTill({ name: 'A', url: 'http://127.0.0.1:9', ...options });
  for (let i = 0; i < options.sales; i += 1) till.sell();
  say({ sold: options.sales });
  setInterval(() => {}, 1000); // stay open until killed
}
