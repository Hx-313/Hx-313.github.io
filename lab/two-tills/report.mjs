// The end-of-day report from the practice incident, as its own process.
//   'locking'  opens a write transaction and holds it while it works. Nobody else can save an order.
//   'reading'  the fix: opens the database read-only, so tills can keep saving.
import { DatabaseSync } from 'node:sqlite';

const [, , file, kind] = process.argv;
const db = new DatabaseSync(file, { readOnly: kind === 'reading', timeout: 5000 });
db.exec(kind === 'reading' ? 'BEGIN' : 'BEGIN IMMEDIATE');
db.prepare('SELECT till, count(*), sum(total) FROM orders GROUP BY till').all();
process.stdout.write('working\n');
setTimeout(() => { db.exec('COMMIT'); db.close(); }, 60_000); // a slow report, still open
