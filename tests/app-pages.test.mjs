import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { appPages, findAppPage } from '../src/data/appPages.js';
import { APP_PAGE_TEXT } from '../src/core/constants/projects/appPageText.js';
import { getStoreLinks } from '../src/pages/projects/storeLinks.js';
import { showcaseProjects } from '../src/data/projects.js';
import { packages } from '../src/data/packages.js';

const read = (p) => readFileSync(resolve(p), 'utf8');
const SLUGS = ['readmate', 'expenseflow', 'speak-and-translate', 'noor-ul-quran', 'pet-care', 'quickscan', 'dietify', 'habit-tracker', 'nextep-vpn', 'lawyersaas'];
const SHIPPED = SLUGS.slice(0, 7);

test('every app has a full page with a complete, user-facing record', () => {
  assert.deepEqual(appPages.map((a) => a.id), SLUGS);
  for (const app of appPages) {
    assert.equal(app.kind, 'app');
    assert.equal(app.detailHref, `/projects/${app.id}/`);
    assert.ok(APP_PAGE_TEXT.status[app.status], `${app.id} has a known status`);
    assert.match(app.tone, /^(lime|yellow|pink|sky|mint|periwinkle|peach|aqua|coral)$/);
    assert.ok(app.summary.length >= 80 && app.summary.length <= 160, `${app.id} summary fits a meta description (${app.summary.length})`);
    assert.ok(app.overview.length >= 2, `${app.id} has an overview`);
    // Dietify has no store listing, so its page stays short rather than invent features.
    assert.ok(app.highlights.length >= 4, `${app.id} lists highlights`);
    assert.ok(app.audience.length >= 3 && app.trust.length >= 2, `${app.id} has audience and trust`);
    assert.ok(app.faq.length >= 3 && app.faq.length <= 5, `${app.id} has 3 to 5 questions`);
    assert.ok(app.platforms.length > 0, `${app.id} names its platforms`);
    for (const key of ['languages', 'pricing', 'role', 'seoTitle']) {
      if (key in app) assert.ok(typeof app[key] === 'string' && app[key].length > 0, `${app.id} ${key} is filled in or left out`);
    }
    if (app.seoTitle) assert.ok(app.seoTitle.length <= 65 && app.seoTitle.startsWith(app.name), `${app.id} SEO title leads with the name and fits (${app.seoTitle.length})`);
    if (getStoreLinks(app).length > 0) assert.equal(app.status, 'shipped', `${app.id} has a store listing, so it is shipped`);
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
  const stack = /\b(flutter|dart|mysql|node\.?js|tesseract|ml kit|sdk|apache|poi|codebase|rendering engines?|offline-first|clean architecture)\b/i;
  assert.doesNotMatch(pageCopy, stack, 'no stack names: the archive `tech` field carries those');
});

test('shipped apps: Live status, store buttons from real listings, no app listed twice', () => {
  for (const id of SHIPPED) {
    const app = findAppPage(id);
    assert.equal(app.status, 'shipped', `${id} is shipped`);
    assert.equal(APP_PAGE_TEXT.status[app.status], 'Live');
    assert.deepEqual(app.screenshots, [], `${id} waits for the owner's real screens`);
  }
  assert.deepEqual(getStoreLinks(findAppPage('noor-ul-quran')).map((l) => l.key), ['googlePlay', 'appStore']);
  for (const id of ['readmate', 'expenseflow', 'speak-and-translate', 'pet-care']) {
    assert.deepEqual(getStoreLinks(findAppPage(id)).map((l) => l.key), ['googlePlay'], `${id} links its Google Play listing`);
  }
  assert.ok(!('pricing' in findAppPage('dietify')), 'no listing to back a price for Dietify');
  assert.equal(appPages.filter((app) => app.featured).length, 1, 'one featured archive record');
  assert.ok(Array.isArray(findAppPage('readmate').proof), 'the featured card proof points are strings, apart from the highlight cards');

  const archiveIds = [...showcaseProjects, ...appPages, ...packages].map(({ id }) => id);
  assert.equal(new Set(archiveIds).size, archiveIds.length, 'every archive record is unique');
  assert.deepEqual(showcaseProjects.map(({ id }) => id), ['wos'], 'apps are not duplicated in showcaseProjects');
});

test('package-style routing, pre-rendering and discovery for the app pages', () => {
  const app = read('src/app/App.jsx');
  assert.ok(app.includes("appPages.map(({ id }) => `/projects/${id}`)"), 'every app page is pre-rendered from the data');
  assert.ok(app.includes("packages.map(({ id }) => `/projects/${id}`)"), 'every package is pre-rendered from the data');
  const llms = read('public/llms.txt');
  const llmsFull = read('public/llms-full.txt');
  for (const slug of SLUGS) {
    assert.ok(findAppPage(slug), `${slug} is an app page record, so it is pre-rendered and in the generated sitemap`);
    assert.ok(llms.includes(`https://solithx.com/projects/${slug}`) && llmsFull.includes(`https://solithx.com/projects/${slug}`), `${slug} in llms files`);
  }
  const detail = read('src/pages/projects/ProjectDetailPage.jsx');
  assert.match(detail, /const appPage = findAppPage\(slug\);\s*if \(appPage\) return <AppDetailPage app=\{appPage\} \/>;/);
  assert.match(detail, /if \(slug !== 'wos'\) return <NotFound \/>;/, 'WOS keeps its case study; there is no stub page left');
  assert.ok(!/PROJECT_SLUG_ALIASES|SHOWCASE_IDS|project-detail/.test(detail), 'the old stub path is gone');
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
  assert.match(jsx, /const seoTitle = app\.seoTitle \?\? /, 'the page title comes from the record when it has one');
  assert.match(jsx, /\]\.filter\(\(\[, value\]\) => value\);/, 'glance rows without a source are left off');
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
  assert.match(jsx, /<li key=\{shot\.src\} className="app-screens__item" data-guard-media data-watermark=\{guard\.watermark\}>\s*<GuardedImage /, 'each screen is a guarded canvas');
});

test('owner pictures are spread through the page sections, never in one gallery', () => {
  const SLOTS = ['overview', 'highlights', 'split', 'faq'];
  const withFigures = appPages.filter((app) => app.figures);
  assert.deepEqual(withFigures.map((app) => app.id), ['readmate', 'expenseflow', 'speak-and-translate', 'quickscan', 'dietify']);
  const seen = new Set();
  for (const app of withFigures) {
    const slots = Object.keys(app.figures);
    assert.ok(slots.length >= 2 && slots.every((slot) => SLOTS.includes(slot)), `${app.id} uses two or more known slots`);
    for (const [slot, figure] of Object.entries(app.figures)) {
      assert.match(figure.kind, /^(wide|phones)$/);
      assert.ok(figure.caption.length > 20, `${app.id} ${slot} has a caption`);
      assert.ok(figure.kind === 'wide' ? figure.items.length === 1 : [2, 4].includes(figure.items.length), `${app.id} ${slot} holds one graphic, or two or four phones`);
      for (const item of figure.items) {
        assert.ok(item.src.includes('/assets/shots/') && existsSync(resolve(`public${item.src}`)), `${item.src} exists in the guarded folder`);
        assert.ok(item.width && item.height && item.alt.length > 20, `${item.src} declares size and a descriptive alt`);
        assert.ok(!seen.has(item.src), `${item.src} is used once`);
        seen.add(item.src);
      }
    }
  }
  for (const app of appPages) for (const shot of app.screenshots) assert.ok(shot.src.includes('/assets/shots/'), `${shot.src} is in the guarded folder`);

  const jsx = read('src/pages/projects/AppDetailPage.jsx');
  assert.ok(jsx.includes('<AppFigure figure={figures.overview} tone={app.tone} placement="side" />'), 'beside the overview');
  assert.ok(jsx.includes('<AppFigure figure={figures.highlights} tone={app.tone} placement="band" />'), 'under the highlights');
  assert.ok(jsx.includes('<AppFigure figure={figures.split} tone={app.tone} placement="band" flip />'), 'under the audience and trust lists');
  assert.ok(jsx.includes('<AppFigure figure={figures.faq} tone={app.tone} placement="side" />'), 'beside the questions');
  assert.equal((jsx.match(/<img\b/g) || []).length, 2, 'only the cover and the mascot spotlight are plain images');
});
