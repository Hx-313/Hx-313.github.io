import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SOLUTIONS_TEXT } from '../src/core/constants/solutions/solutionsText.js';

const read = (p) => readFileSync(resolve(p), 'utf8');

test('SOLUTIONS_TEXT lists the three numbered domains with shipped work behind them', () => {
  assert.equal(SOLUTIONS_TEXT.chapter.index, '04');
  // Trimmed from six (owner, 2026-12-23): events, university and civic work had no shipped project.
  assert.deepEqual(SOLUTIONS_TEXT.items.map((d) => d.number), ['01', '02', '03']);
  assert.deepEqual(SOLUTIONS_TEXT.items.map((d) => d.title), [
    'Restaurant & commerce',
    'Business operations',
    'Codebase rescue',
  ]);
  for (const domain of SOLUTIONS_TEXT.items) {
    assert.ok(domain.title && domain.description && domain.tags, `${domain.number} is complete`);
    assert.ok(Object.isFrozen(domain));
  }
  assert.match(SOLUTIONS_TEXT.headline.soft, /build the system around it/);
});

test('SolutionsSection keeps the #solutions anchor and renders an ordered list from constants', () => {
  const jsx = read('src/modules/home/presentation/solutions/SolutionsSection.jsx');

  assert.match(jsx, /<section id="solutions" className="domains" aria-labelledby="solutions-heading" data-section="solutions">/);
  assert.match(jsx, /<ChapterHeader index=\{SOLUTIONS_TEXT\.chapter\.index\}/);
  assert.match(jsx, /<h2 id="solutions-heading" className="ui-chapter-title domains-title">/);
  assert.match(jsx, /<ol className="domains-list" aria-label=\{SOLUTIONS_TEXT\.aria\.list\}>/);
  assert.match(jsx, /<h3 className="domains-row__title">\{domain\.title\}<\/h3>/);
  assert.match(jsx, /<span className="domains-row__number" aria-hidden="true">/, 'the visual number is decorative; the list is ordered');
  assert.ok(!/role="list"|<article/.test(jsx), 'rows are list items, not cards');
  assert.ok(!/>[A-Z][a-z]+ [a-z]+</.test(jsx), 'no literal copy in JSX');
});

test('solutions.css uses tokens and the spacing scale, stacking rows under 900px', () => {
  const css = read('src/modules/home/presentation/solutions/solutions.css');

  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(css), 'no hex colors');
  assert.ok(!/var\(--(ref|color|ithx)-/.test(css), 'roles only');
  assert.ok(!/\b\d*\.?\d+rem\b/.test(css.replace(/font-size:[^;]+;/g, '').replace(/scroll-margin-top:[^;]+;/g, '')), 'gaps and paddings come from the --space scale');
  assert.match(css, /scroll-margin-top: var\(--header-offset/);
  assert.match(css, /\.domains-list\s*\{[\s\S]*?border-top: var\(--stroke\) solid var\(--outline\)/);
  assert.match(css, /grid-template-areas:\s*'number title'\s*'number text'\s*'number tags'/, 'mobile rows stack beside the number');
  assert.match(css, /@media \(min-width: 900px\)[\s\S]*grid-template-areas: 'number title text tags'/);
  assert.ok(!/@keyframes|transition/.test(css), 'static list');
});
