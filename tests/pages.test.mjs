import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { PROJECTS_PAGE_TEXT } from '../src/core/constants/projects/projectsPageText.js';
import { NOT_FOUND_TEXT } from '../src/core/constants/not-found/notFoundText.js';

const read = (p) => readFileSync(resolve(p), 'utf8');
const noRefs = (css, name) => {
  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(css), `${name}: no hex colors`);
  assert.ok(!/var\(--(ref|color|ithx)-/.test(css), `${name}: roles only`);
  assert.ok(!/\b\d*\.?\d+rem\b/.test(css.replace(/font-size:[^;]+;/g, '').replace(/scroll-margin-top:[^;]+;/g, '')), `${name}: spacing from the --space scale`);
};

test('route changes reset the scroll position or honour the hash', () => {
  const jsx = read('src/app/ScrollToTop.jsx');
  assert.match(jsx, /useLocation/);
  assert.match(jsx, /window\.scrollTo\(\{ top: 0, left: 0, behavior: 'auto' \}\)/);
  assert.match(jsx, /document\.querySelector\(hash\)/);
  assert.match(jsx, /prefers-reduced-motion/);
  assert.match(read('src/app/Layout.jsx'), /<ScrollToTop \/>/, 'mounted once in the layout');
});

test('standalone pages share the page shell and take their copy from constants', () => {
  assert.match(read('src/shared/ui/ui.css'), /\.ui-page\s*\{[\s\S]*?padding-top: var\(--space-20\)/);
  const about = read('src/pages/about/AboutPage.jsx');
  assert.match(about, /className="ui-page"/);
  assert.match(about, /<AboutSection headingTag="h1" \/>/);
  assert.match(about, /SEO_TEXT\.aboutTitle/);
  const contact = read('src/pages/contact/ContactPage.jsx');
  assert.match(contact, /className="ui-page"/);
  assert.match(contact, /<ContactSection titleTag="h1" \/>/);
  assert.match(contact, /SEO_TEXT\.contactTitle/);
  assert.ok(!/style=\{\{/.test(about + contact), 'no inline styles');
});

test('404 shows Dash and the chapter with routes home and to the work', () => {
  const jsx = read('src/pages/not-found/NotFound.jsx');
  assert.match(jsx, /<Dash expression="focused" size=\{220\} label=\{mascot\.label\} \/>/);
  assert.match(jsx, /<ChapterHeader index=\{chapter\.index\} label=\{chapter\.label\} \/>/);
  assert.match(jsx, /<h1 id="not-found-heading" className="ui-chapter-title">/);
  assert.match(jsx, /<Link to=\{actions\.home\.href\} className="ui-button ui-button--glossy ui-button--md">/);
  assert.match(jsx, /noIndex/);
  assert.ok(!/style=\{\{|ithx-/.test(jsx), 'no inline styles or legacy tokens');
  assert.equal(NOT_FOUND_TEXT.chapter.index, '404');
  assert.equal(NOT_FOUND_TEXT.actions.home.href, '/');
  noRefs(read('src/pages/not-found/not-found.css'), 'not-found.css');
});

test('projects archive is a featured card plus alternating, interleaved rows, all data-driven', () => {
  const jsx = read('src/pages/projects/ProjectsPage.jsx');
  const data = read('src/data/projects.js');

  assert.ok(!/animejs|react-icons|useEffect|useRef/.test(jsx), 'no gallery animation, no icon packs');
  assert.match(jsx, /className="ui-page projects-page"/);
  assert.match(jsx, /<Card as="section" variant="filled" tone=\{featured\.tone\} className="archive-featured"/);
  assert.match(jsx, /<Card as="li" variant="outlined" className="archive-card archive-card--row"/);
  assert.match(jsx, /const rows = interleaveByKind\(archive\);/, 'kinds are dealt out in turn, not grouped');
  assert.match(jsx, /<ol className="archive__rows" aria-label=\{archiveText\.aria\}>/);
  assert.match(jsx, /\{project\.summary\}/, 'summaries live on the records');
  assert.match(jsx, /<ContactSection kickerLabel=\{contact\.kickerLabel\} titleAccent=\{contact\.titleAccent\} lead=\{contact\.lead\} \/>/);
  assert.ok(!/projectSummaries|featuredSummary|Selected projects|More from the portfolio|Explore the work/.test(jsx), 'no literal copy');

  const showcase = data.slice(data.indexOf('export const showcaseProjects'));
  const ids = [...showcase.matchAll(/    id: '([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(ids, ['wos'], 'apps live once, in appPages.js; showcaseProjects keeps archive-only records');
  assert.equal((showcase.match(/    summary:/g) || []).length, 1, 'every archive record has a summary');
  assert.equal((showcase.match(/    tone: '(lime|yellow|pink|sky|mint|periwinkle|peach|aqua|coral)'/g) || []).length, 1, 'every archive record has a tone');
  const featuredCount = (source) => (source.match(/    featured: true/g) || []).length;
  assert.equal(featuredCount(showcase) + featuredCount(read('src/data/appPages.js')), 1, 'one featured archive project');
  assert.match(jsx, /featured\.proof\?\.map/, 'the featured card shows proof points, not the app page highlight cards');
  assert.equal(PROJECTS_PAGE_TEXT.chapter.index, '02');

  const css = read('src/pages/projects/projects-page.css');
  noRefs(css, 'projects-page.css');
  assert.match(css, /\.archive-card--row:nth-child\(even\) > \.archive-card__media \{\s*order: 2;/, 'rows alternate sides');
  assert.match(css, /@media \(min-width: 1100px\)[\s\S]*?minmax\(0, 7fr\) minmax\(0, 5fr\)/, 'rows alternate width');
  assert.match(css, /\.archive-card__details summary\s*\{[\s\S]*?min-height: 44px/);
  assert.ok(!/@keyframes|data-theme/.test(css));
});

test('store links only pass real https store listings', async () => {
  const { getStoreLinks } = await import('../src/pages/projects/storeLinks.js');
  assert.deepEqual(getStoreLinks({ storeLinks: { googlePlay: 'https://play.google.com/store/apps/details?id=x', appStore: 'https://apps.apple.com/' } }).map((l) => l.key), ['googlePlay']);
  assert.deepEqual(getStoreLinks({ storeLinks: { googlePlay: 'http://play.google.com/store/apps/details?id=x' } }), []);
  assert.deepEqual(getStoreLinks({}), []);
});

test('project detail route: apps and packages get full pages, WOS its case study on tokens', () => {
  const jsx = read('src/pages/projects/ProjectDetailPage.jsx');
  assert.match(jsx, /if \(slug !== 'wos'\) return <NotFound \/>;/, 'no stub page: unknown slugs are a 404');
  assert.match(jsx, /<SEO title=\{SEO_TEXT\.wosTitle\} description=\{SEO_TEXT\.wosDescription\}/);
  assert.match(jsx, /<WosCaseStudy \/>/);
  assert.ok(!/style=\{\{/.test(jsx), 'no inline styles');
  assert.ok(!existsSync(resolve('src/pages/projects/project-detail.css')), 'the stub stylesheet is retired');
  assert.equal(PROJECTS_PAGE_TEXT.detail, undefined, 'stub copy retired with it');

  const wos = read('src/pages/projects/wos.jsx');
  assert.match(wos, /<Card key=\{id\} variant="outlined" className="wos-arch-card">/);
  assert.match(wos, /<Card key=\{id\} variant="filled" tone=\{DECISION_TONES\[index % DECISION_TONES\.length\]\} className="wos-decision-card">/);
  assert.match(wos, /<Card key=\{id\} variant="outlined" className="wos-client-card">/);
  assert.match(wos, /<Link to=\{cta\.primary\.href\} className="ui-button ui-button--glossy ui-button--md">/);
  assert.ok(!/view live|Responsibilities on this project|Project navigation|↗ Live/.test(wos), 'WOS copy comes from WOS_TEXT');
  const wosCss = read('src/pages/projects/wos.css');
  noRefs(wosCss, 'wos.css');
  assert.match(wosCss, /\.wos-hero-image-wrap\s*\{[\s\S]*?var\(--pastel-coral\)/, 'WOS keeps its coral tint');
  assert.ok(existsSync(resolve('public/assets/wos/hero.webp')));
});

test('Phase 8 QA: skip link, contact heading levels, email route target', () => {
  const layout = read('src/app/Layout.jsx');
  const ui = read('src/shared/ui/ui.css');
  assert.match(layout, /<a className="ui-skip-link" href="#top">\{UI_TEXT\.skipLink\}<\/a>\s*<AmbientBackground \/>/, 'the skip link is the first thing in the page');
  assert.match(layout, /<main id="top">/);
  assert.match(ui, /\.ui-skip-link:focus-visible \{[\s\S]*?transform: none;/, 'skip link appears on focus');

  const section = read('src/modules/contact/presentation/ContactSection.jsx');
  assert.match(section, /const headingTag = titleTag === 'h1' \? 'h2' : 'h3';/);
  assert.match(section, /<ContactForm headingTag=\{headingTag\} \/>/);
  assert.match(section, /<ContactChannels headingTag=\{headingTag\} \/>/);
  assert.match(read('src/modules/contact/presentation/ContactForm.jsx'), /<Heading className="contact-form__title"/);
  assert.match(read('src/modules/contact/presentation/ContactChannels.jsx'), /<Heading className="ui-card__title contact-fast__title">/);
  assert.match(read('src/modules/contact/presentation/contact.css'), /\.contact-route__mail \{[\s\S]*?min-height: 44px;/);

  assert.equal(existsSync('src/core/constants/intro'), false, 'intro copy retired with the intro');
});

