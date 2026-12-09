import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { WORK_TEXT } from '../src/core/constants/work/workText.js';

const read = (p) => readFileSync(resolve(p), 'utf8');
const projectsSource = read('src/data/projects.js').split('export const showcaseProjects')[0];
const homeIds = ['readmate', 'dietify', 'speak', 'expenseflow', 'wos'];

test('home projects are ordered as the mockup grid, with WOS featured and every card toned', () => {
  const positions = homeIds.map((id) => projectsSource.indexOf(`id: '${id}'`));
  assert.ok(positions.every((p) => p >= 0), 'all home projects are present');
  assert.deepEqual([...positions].sort((a, b) => a - b), positions, 'order is readmate, dietify, speak, expenseflow, wos');
  assert.equal((projectsSource.match(/featured: true/g) ?? []).length, 1, 'exactly one featured home record');
  for (const id of homeIds) {
    const start = projectsSource.indexOf(`id: '${id}'`);
    const record = projectsSource.slice(start, projectsSource.indexOf('\n  },', start));
    assert.match(record, /tone: '(lime|yellow|pink|sky|mint|periwinkle|peach|aqua|coral)'/, `${id} has a pastel tone`);
    assert.match(record, /detailHref: '\/projects\//, `${id} has a detail route`);
    const image = record.match(/image: assetPath\('([^']+)'\)/)?.[1];
    assert.ok(image && existsSync(resolve(`public${image}`)), `${id} image exists`);
    assert.match(record, /imageWidth: \d+,\s*imageHeight: \d+/, `${id} declares image dimensions`);
  }
});

test('every home project detail route is pre-rendered and listed', () => {
  const app = read('src/app/App.jsx');
  const sitemap = read('public/sitemap.xml');
  const slugs = [...projectsSource.matchAll(/detailHref: '\/projects\/([a-z-]+)'/g)].map((m) => m[1]);
  for (const slug of new Set(slugs)) {
    assert.ok(app.includes(`'/projects/${slug}'`), `${slug} is in getStaticPaths`);
    assert.ok(sitemap.includes(`https://solithx.com/projects/${slug}/</loc>`), `${slug} is in the sitemap`);
  }
});

test('WorkSection renders the featured card and the grid from data and constants', () => {
  const jsx = read('src/modules/home/presentation/work/WorkSection.jsx');

  assert.equal(WORK_TEXT.chapter.index, '02');
  assert.match(jsx, /<section id="work" className="work" aria-labelledby="work-heading"/);
  assert.match(jsx, /<ChapterHeader index=\{WORK_TEXT\.chapter\.index\}/);
  assert.match(jsx, /<Link className="work-all" to=\{WORK_TEXT\.all\.href\}>/);
  assert.match(jsx, /projects\.find\(\(project\) => project\.featured\)/);
  assert.match(jsx, /<Card variant="filled" tone=\{featured\.tone\} interactive className="work-featured">/);
  assert.match(jsx, /<Card variant="filled" tone=\{project\.tone\} interactive className="work-card">/);
  assert.match(jsx, /<Link className="ui-card__link" to=\{featured\.detailHref\}>\{featured\.name\}<\/Link>/, 'the title link is the accessible name');
  assert.match(jsx, /<Link className="ui-card__link" to=\{project\.detailHref\}>\{project\.name\}<\/Link>/);
  assert.match(jsx, /aria-hidden="true">\s*\{WORK_TEXT\.featured\.cta\}/, 'the visual CTA does not duplicate the link');
  assert.match(jsx, /<Tag>\{platform\}<\/Tag>/);
  assert.match(jsx, /loading="lazy"/);
  assert.ok(!/IntersectionObserver|addEventListener|useEffect|useRef/.test(jsx), 'no carousel script');
  assert.ok(!/>[A-Z][a-z]+ [a-z]+</.test(jsx), 'no literal copy in JSX');
});

test('Card primitive carries M3 states on tokens, and work.css adapts 1/2/4 columns', () => {
  const ui = read('src/shared/ui/ui.css');
  const css = read('src/modules/home/presentation/work/work.css');
  const card = read('src/shared/ui/Card.jsx');

  assert.match(card, /variant = 'outlined'/);
  assert.match(card, /ui-card--\$\{variant\}/);
  assert.match(ui, /\.ui-card--filled\s*\{[\s\S]*?--on-surface: var\(--on-pastel\)[\s\S]*?--lift-color: var\(--on-pastel\)/, 'filled cards remap roles for nested primitives');
  for (const tone of ['lime', 'yellow', 'pink', 'sky', 'mint', 'periwinkle', 'peach', 'aqua', 'coral']) assert.match(ui, new RegExp(`\\.ui-card--${tone} \\{ --card-bg: var\\(--pastel-${tone}\\); \\}`));
  assert.match(ui, /\.ui-card--interactive \.ui-card__link::after\s*\{[\s\S]*?inset: 0/, 'stretched link makes the whole card the target');
  assert.match(ui, /\.ui-card--interactive:hover\s*\{[\s\S]*?transform: translateY\(-2px\)/);
  assert.match(ui, /\.ui-card--interactive:active\s*\{[\s\S]*?var\(--lift-pressed\)/);
  assert.match(ui, /\.ui-card--interactive:has\(\.ui-card__link:focus-visible\)\s*\{[\s\S]*?var\(--focus-ring\)/);
  assert.match(ui, /\.ui-card__action\s*\{[\s\S]*?min-height: 44px/);
  assert.match(ui, /\.ui-card--interactive,\s*\.ui-card__arrow \{\s*transition: none;/, 'reduced motion stops card motion');

  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(css), 'no hex colors');
  assert.ok(!/var\(--(ref|color|ithx)-/.test(css), 'roles only');
  assert.match(css, /scroll-margin-top: var\(--header-offset/);
  assert.match(css, /@media \(min-width: 600px\)[\s\S]*repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(css, /@media \(min-width: 1024px\)[\s\S]*repeat\(4, minmax\(0, 1fr\)\)/);
  assert.ok(!/@keyframes|position:\s*sticky|filter:\s*blur/.test(css), 'no carousel effects');
});
