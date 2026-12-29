import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { FAILURES, runFailures, TOKENS } from '../lab/two-tills/failures.mjs';
import { countShop, createShop, fillStock, openDatabase } from '../lab/two-tills/shop.mjs';
import { TWO_TILLS_TEXT as T } from '../src/core/constants/labs/twoTillsText.js';
import { PROJECT_CATEGORIES } from '../src/modules/contact/domain/contactData.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const results = JSON.parse(read('src/data/twoTillsLab.json'));

test('the final version survives all twelve failures, run here for real', async () => {
  for (const { id, should, final } of await runFailures(['final'])) assert.equal(final, should, id);
});

test('every way in that the page calls tested is refused', async () => {
  const db = openDatabase(':memory:');
  fillStock(db);
  const shop = createShop({ db, tokens: TOKENS, paymentMs: 0 });
  const url = await shop.listen();
  const send = async (body, who = 'A') => (await fetch(`${url}/orders`, { method: 'POST', headers: { authorization: `Bearer ${TOKENS[who] ?? who}` }, body: typeof body === 'string' ? body : JSON.stringify(body) }).catch(() => ({ status: 'dropped' }))).status;
  const order = (more) => ({ id: randomUUID(), sku: 'burger', qty: 1, soldAt: Date.now(), ...more });
  try {
    const good = order();
    assert.equal(await send(good), 200);
    assert.equal(await send(good), 200, 'a repeat gets the first answer again');
    assert.equal(await send({ ...good, qty: 2 }), 409, 'same number, different order');
    assert.equal(await send(good, 'B'), 409, 'same number from another till');
    assert.equal(await send(order(), 'guess'), 401, 'unknown device');
    assert.equal(await send(order(), 'kitchen'), 403, 'the kitchen cannot sell');
    assert.equal((await fetch(`${url}/kitchen`, { headers: { authorization: `Bearer ${TOKENS.A}` } })).status, 403, 'a till cannot read tickets');
    for (const bad of ['{', order({ qty: -5 }), order({ qty: 0.5 }), order({ id: 'x' }), order({ sku: 'gold' })]) assert.equal(await send(bad), 400);
    assert.ok([400, 'dropped'].includes(await send(JSON.stringify(order({ note: 'x'.repeat(5000) })))), 'too large');
    assert.equal(countShop(db).accepted, 1, 'only the one good order was saved');
  } finally {
    await shop.close();
    db.close();
  }
});

test('the page shows the measured results, not typed-in numbers', () => {
  assert.deepEqual(results.failures.map(({ id }) => id), FAILURES.map(({ id }) => id));
  assert.deepEqual(Object.keys(T.failures.items).sort(), FAILURES.map(({ id }) => id).sort());
  for (const { id, should, final } of results.failures) assert.equal(final, should, `${id} in the saved run`);
  assert.equal(results.incident.lost, 0);
  assert.equal(results.afterFix.late, 0);
  assert.ok(results.incident.events.every(({ id }) => T.incident.events[id]), 'every event has text');

  const page = read('src/pages/labs/TwoTillsPage.jsx');
  assert.match(page, /import results from '\.\.\/\.\.\/data\/twoTillsLab\.json'/);
  assert.match(T.notice, /no code, data or screens from WOS or any client/);
  assert.match(T.incident.scripted, /run on purpose/);
  assert.ok(T.threats.items.some(({ tested }) => !tested), 'open risks are named');
});

test('the lab is reachable and its buttons lead somewhere real', () => {
  assert.match(read('src/app/App.jsx'), /path: 'labs\/two-tills'/);
  assert.match(read('src/core/constants/navigation/footerText.js'), /href: '\/labs\/two-tills\/'/);
  for (const page of ['ProjectsPage', 'wos']) assert.match(read(`src/pages/projects/${page}.jsx`), /<LabTeaser/);
  assert.ok(PROJECT_CATEGORIES.includes(T.cta.request.category));
  assert.ok(T.seo.title.length <= 60 && T.seo.description.length <= 160);
  assert.doesNotMatch(read('src/pages/labs/two-tills.css'), /#[0-9a-fA-F]{3,8}\b/, 'tokens only');
});
