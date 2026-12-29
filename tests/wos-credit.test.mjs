import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WOS_TEXT } from '../src/core/constants/projects/wosText.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('the WOS page says who built what, as the owner confirmed it (2026-12-29)', () => {
  const { credit, scope } = WOS_TEXT.role;
  const work = Object.fromEntries(credit.rows.map((row) => [row.id, row.work]));
  assert.deepEqual(work, { epos: 'sole', kds: 'sole', admin: 'shared', terminal: 'shared', customer: 'shared' });

  const terminal = scope.find((line) => line.includes('order-terminal'));
  assert.match(terminal, /Built the KDS on my own/);
  assert.match(terminal, /co-developed the order-terminal app/);
  assert.match(read('public/llms-full.txt'), /co-developed the order-terminal app/, 'AI readers get the same credit');
});

test('the credit is a real table with text labels, all from constants', () => {
  const jsx = read('src/pages/projects/wos.jsx');
  assert.match(jsx, /<caption>\{role\.credit\.caption\}<\/caption>/);
  assert.match(jsx, /<th scope="col">\{role\.credit\.part\}<\/th>/);
  assert.match(jsx, /<th scope="row">\{part\}<\/th>/);
  assert.match(jsx, /\{role\.credit\.labels\[work\]\}/, 'the label is text, not only a colour');
});
