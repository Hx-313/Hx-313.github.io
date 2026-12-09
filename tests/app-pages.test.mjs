import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { appPages, findAppPage } from '../src/data/appPages.js';
import { APP_PAGE_TEXT } from '../src/core/constants/projects/appPageText.js';

const read = (p) => readFileSync(resolve(p), 'utf8');
const SLUGS = ['habit-tracker', 'nextep-vpn', 'lawyersaas'];

test('three app pages with complete, user-facing records', () => {
  assert.deepEqual(appPages.map((a) => a.id), SLUGS);
  for (const app of appPages) {
    assert.equal(app.kind, 'app');
    assert.equal(app.detailHref, `/projects/${app.id}`);
    assert.ok(APP_PAGE_TEXT.status[app.status], `${app.id} has a known status`);
    assert.match(app.tone, /^(lime|yellow|pink|sky|mint|periwinkle|peach|aqua|coral)$/);
    assert.ok(app.summary.length >= 80 && app.summary.length <= 160, `${app.id} summary fits a meta description (${app.summary.length})`);
    assert.ok(app.overview.length >= 2, `${app.id} has an overview`);
    assert.ok(app.highlights.length >= 6, `${app.id} lists highlights`);
    assert.ok(app.audience.length >= 3 && app.trust.length >= 3 && app.faq.length >= 3);
    assert.ok(app.platforms.length > 0 && app.languages && app.pricing && app.role);
    assert.ok(Array.isArray(app.screenshots), 'screenshots is a list (owner supplies them)');
    for (const shot of app.screenshots) {
      assert.ok(existsSync(resolve(`public${shot.src}`)), `${shot.src} exists`);
      assert.ok(shot.width && shot.height && shot.alt.length > 20, `${shot.src} declares size and a descriptive alt`);
    }
    for (const asset of [app.image, app.logo, app.spotlight?.image].filter(Boolean)) {
      assert.ok(existsSync(resolve(`public${asset}`)), `${asset} exists`);
    }
    assert.ok(app.imageWidth && app.imageHeight && app.imageAlt, `${app.id} hero declares size and alt`);
    for (const id of app.related) assert.ok(findAppPage(id) && id !== app.id);
  }
});

test('app copy stays in plain language: no architecture or stack internals (owner rule 2026-12-09)', () => {
  const pageCopy = appPages.map(({ summary, description, overview, highlights, audience, trust, faq, spotlight }) =>
    JSON.stringify({ summary, description, overview, highlights, audience, trust, faq, spotlight })).join('\n');
  const banned = /\b(architecture|backend|server-side|api|database|sqlite|drift|riverpod|bloc|hilt|room|retrofit|laravel|wireguard|multi-tenant|kotlin|jetpack|compose|dio|certificate|pinning|repository|state management)\b/i;
  assert.doesNotMatch(pageCopy, banned);
});

test('package-style routing, pre-rendering and discovery for the app pages', () => {
  const app = read('src/app/App.jsx');
  const sitemap = read('public/sitemap.xml');
  const llms = read('public/llms.txt');
  const llmsFull = read('public/llms-full.txt');
  for (const slug of SLUGS) {
    assert.ok(app.includes(`'/projects/${slug}'`), `${slug} in getStaticPaths`);
    assert.ok(sitemap.includes(`https://solithx.com/projects/${slug}/</loc>`), `${slug} in the sitemap`);
    assert.ok(llms.includes(`https://solithx.com/projects/${slug}`) && llmsFull.includes(`https://solithx.com/projects/${slug}`), `${slug} in llms files`);
  }
  const detail = read('src/pages/projects/ProjectDetailPage.jsx');
  assert.match(detail, /const appPage = findAppPage\(slug\);\s*if \(appPage\) return <AppDetailPage app=\{appPage\} \/>;/);
  const archive = read('src/pages/projects/ProjectsPage.jsx');
  assert.match(archive, /const archiveRecords = \[\.\.\.showcaseProjects, \.\.\.appPages, \.\.\.packages\];/);
  assert.match(archive, /PROJECTS_PAGE_TEXT\.card\.inDevelopment/);
});

test('AppDetailPage template: hero with glance panel, sections, schemas, copy from constants', () => {
  const jsx = read('src/pages/projects/AppDetailPage.jsx');
  assert.match(jsx, /<Card variant="filled" tone=\{app\.tone\} className="app-hero">/);
  assert.match(jsx, /<dl className="app-glance">/);
  assert.match(jsx, /\{app\.screenshots\.length > 0 && \(/, 'the screens section hides until screenshots exist');
  assert.match(jsx, /\{app\.spotlight && \(/);
  assert.match(jsx, /<ul className="app-screens" aria-label=\{shotsText\.aria\} tabIndex=\{0\}>/, 'the screens strip scrolls by keyboard');
  assert.match(jsx, /<details key=\{question\} className="app-faq__item">/);
  assert.match(jsx, /softwareAppSchema\(/);
  assert.match(jsx, /faqSchema\(app\.faq\)/);
  assert.match(jsx, /breadcrumbSchema\(/);
  assert.match(jsx, /SEO_TEXT\.projectSuffix/);
  assert.match(jsx, /getStoreLinks\(app\)/, 'store buttons appear once real listings exist');
  for (const key of ['overview', 'highlights', 'audience', 'trust', 'spotlight', 'screenshots', 'faq', 'related']) assert.match(jsx, new RegExp(`sections\\.${key}\\b`));
  assert.ok(!/style=\{\{/.test(jsx), 'no inline styles');
  assert.ok(!/>[A-Z][a-z]+ [a-z]+</.test(jsx), 'no literal copy in JSX');

  const css = read('src/pages/projects/app-detail.css');
  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(css), 'no hex colors');
  assert.ok(!/var\(--(ref|color|ithx)-/.test(css), 'roles only');
  assert.ok(!/\b\d*\.?\d+rem\b/.test(css.replace(/font-size:[^;]+;/g, '')), 'spacing from the --space scale');
  assert.match(css, /\.app-faq__question \{[\s\S]*?min-height: 56px/);
  assert.match(css, /@media \(min-width: 960px\)[\s\S]*?\.app-hero \{\s*grid-template-columns/);
});

test('Nextep VPN carries the owner screens, in flow order', () => {
  const nextep = findAppPage('nextep-vpn');
  assert.deepEqual(nextep.screenshots.map((s) => s.src.split('/').pop()), ['screen-1.webp', 'screen-2.webp', 'screen-3.webp', 'screen-4.webp', 'screen-5.webp']);
});

test('Habit Tracker carries the owner screens: onboarding, dashboard, then each area', () => {
  const habit = findAppPage('habit-tracker');
  assert.deepEqual(habit.screenshots.map((s) => s.src.split('/').pop()), Array.from({ length: 15 }, (_, i) => `screen-${i + 1}.webp`));
  assert.ok(habit.screenshots.every((s) => !/dbg|debug/i.test(s.alt)), 'alt text describes the screen, not test data');
});

test('LawyerSaaS shows its real opening screen until more captures arrive', () => {
  const lawyersaas = findAppPage('lawyersaas');
  assert.deepEqual(lawyersaas.screenshots.map((s) => s.src.split('/').pop()), ['screen-1.webp']);
  const jsx = read('src/pages/projects/AppDetailPage.jsx');
  assert.match(jsx, /\{app\.screenshots\.length > 1 && <p className="app-screens__hint">/, 'the scroll hint only shows when there is something to scroll to');
});
