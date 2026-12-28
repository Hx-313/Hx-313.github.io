import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { guides, guideSlugs, findGuide, guidesForPackage, guidePath } from '../src/data/guides.js';
import { packages, findPackage } from '../src/data/packages.js';
import { GUIDES_TEXT } from '../src/core/constants/guides/guidesText.js';
import { FOOTER_TEXT } from '../src/core/constants/navigation/footerText.js';

const read = (p) => readFileSync(resolve(p), 'utf8');
const noRefs = (css, name) => {
  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(css), `${name}: no hex colors`);
  assert.ok(!/var\(--(ref|color|ithx)-/.test(css), `${name}: roles only`);
  assert.ok(!/\b\d*\.?\d+rem\b/.test(css.replace(/font-size:[^;]+;/g, '')), `${name}: spacing from the --space scale`);
  assert.ok(!/font-size:\s*\d+px/.test(css), `${name}: no px font sizes`);
};
const pubStats = JSON.parse(read('src/data/pubStats.json'));

test('one how-to and one comparison per package, at kebab-case /guides/<slug>', () => {
  assert.equal(guides.length, 6);
  for (const pkg of packages) {
    const kinds = guidesForPackage(pkg.id).map((g) => g.kind).sort();
    assert.deepEqual(kinds, ['comparison', 'guide'], `${pkg.id} has a guide and a comparison`);
  }
  assert.deepEqual(guideSlugs, guides.map((g) => `/guides/${g.slug}/`));
  assert.equal(new Set(guideSlugs).size, guideSlugs.length, 'slugs are unique');
  for (const guide of guides) {
    assert.match(guide.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, `${guide.slug} is kebab-case`);
    assert.equal(findGuide(guide.slug), guide);
    assert.equal(guidePath(guide.slug), `/guides/${guide.slug}/`);
    assert.ok(findPackage(guide.pubName), `${guide.slug} is about a known package`);
  }
  assert.equal(findGuide('nope'), undefined);
});

test('every guide is complete, dated, versioned and sourced', () => {
  for (const guide of guides) {
    const name = guide.slug;
    assert.ok(guide.title.length > 20 && guide.seoTitle.length <= 70, `${name} title fits`);
    assert.ok(guide.description.length >= 110 && guide.description.length <= 175, `${name} description is a snippet`);
    assert.ok(guide.answer.length > 200, `${name} opens with a self-contained answer`);
    assert.equal(guide.datePublished, '2026-12-09');
    assert.match(guide.dateModified, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(guide.writtenFor, /^\d+\.\d+\.\d+$/, `${name} says which version it was written against`);
    assert.ok(pubStats.packages[guide.pubName], `${name} package is in the pub.dev snapshot`);
    assert.ok(guide.faq.length >= 3, `${name} has a FAQ`);
    assert.ok(guide.sources.length >= 2 && guide.sources.every((s) => /^https:\/\//.test(s.href)), `${name} cites sources`);
    for (const section of guide.sections) {
      assert.match(section.id, /^[a-z0-9-]+$/);
      for (const block of section.code ?? []) {
        assert.ok(block.label && block.code && /^(dart|bash|xml|kotlin)$/.test(block.language), `${name} code block is labelled`);
        assert.match(block.source.href, /^https:\/\/(pub\.dev|github\.com)\//, `${name} snippet links the README or example it came from`);
      }
    }
  }
  for (const guide of guides.filter((g) => g.kind === 'guide')) {
    const code = guide.sections.flatMap((s) => s.code ?? []);
    assert.ok(code.some((b) => b.code === `flutter pub add ${guide.pubName}`), `${guide.slug} installs its package`);
    assert.ok(!guide.official && !guide.table, 'how-tos carry no comparison table');
  }
});

test('the notifications how-to answers the plain search: both packages, native set-up and fixes', () => {
  const guide = findGuide('schedule-local-notifications-flutter');
  assert.match(guide.seoTitle, /^Flutter local notifications/, 'the search title leads with the words people type');
  assert.ok(guide.seoTitle.length <= 60);
  const ids = guide.sections.map(({ id }) => id);
  for (const id of ['android-setup', 'one-time', 'daily', 'plugin-only', 'not-showing']) assert.ok(ids.includes(id), `has ${id}`);
  const code = guide.sections.flatMap((s) => s.code ?? []).map((b) => b.code).join('\n');
  assert.match(code, /ScheduledNotificationBootReceiver/);
  assert.match(code, /notifications\.zonedSchedule\(/, 'shows the official plugin on its own');
  assert.match(guide.answer, /I maintain the second one/, 'says who wrote the package');
  const steps = guide.sections.map(({ heading }) => heading.match(/^Step (\d+):/)?.[1]).filter(Boolean).map(Number);
  assert.deepEqual(steps, steps.map((_, i) => i + 1), 'steps are numbered in order');
});

test('comparisons are honest: disclosure, official plugin, table and both verdicts', () => {
  const officials = { smart_google_ads: 'google_mobile_ads', smart_inapp_purchase: 'in_app_purchase', flutter_local_smart_notifications: 'flutter_local_notifications' };
  for (const guide of guides.filter((g) => g.kind === 'comparison')) {
    assert.equal(guide.official.name, officials[guide.pubName]);
    assert.equal(guide.official.href, `https://pub.dev/packages/${guide.official.name}`);
    assert.match(guide.official.version, /^\d+\.\d+\.\d+$/);
    assert.match(guide.disclosure, /^I wrote and maintain /, `${guide.slug} discloses authorship up front`);
    assert.ok(guide.table.rows.length >= 8 && guide.table.rows.every((r) => r.aspect && r.official && r.pkg));
    assert.ok(guide.choose.official.length >= 3 && guide.choose.pkg.length >= 3, 'says when to use each');
    assert.ok(guide.sections.some((s) => s.id === 'official-strengths'), 'says what the official plugin does well');
    assert.match(guide.title, / vs /);
  }
});

test('GuidePage: NotFound for unknown slugs, one h1, byline, code, table, schemas, copy from constants', () => {
  const jsx = read('src/pages/guides/GuidePage.jsx');
  assert.match(jsx, /const guide = findGuide\(slug\);[\s\S]*?if \(!guide \|\| !pkg\) return <NotFound \/>;/);
  assert.equal((jsx.match(/<h1\b/g) || []).length, 1, 'one h1');
  assert.match(jsx, /<time dateTime=\{guide\.dateModified\}>/, 'visible last-updated date');
  assert.match(jsx, /\{author\.name\}/, 'visible author byline');
  assert.match(jsx, /guide\.writtenFor/);
  assert.match(jsx, /<pre className="guide-code__pre" tabIndex=\{0\}[^>]*>\s*<code/, 'semantic pre/code that keyboard users can scroll');
  assert.match(jsx, /<CopyButton\s+text=\{code\}/, 'every snippet has a copy button');
  assert.match(jsx, /<table className="guide-table">\s*<caption[\s\S]*?<th scope="col">[\s\S]*?<th scope="row">/, 'comparison is a real table');
  assert.match(jsx, /guideArticleSchema\(guide, pkg\)/);
  assert.match(jsx, /faqSchema\(guide\.faq\)/);
  assert.match(jsx, /breadcrumbSchema\(\[[\s\S]*?seo\.crumbGuides[\s\S]*?guide\.title/);
  assert.match(jsx, /to=\{pkg\.detailHref\}/, 'links back to the package page');
  assert.match(jsx, /guidesForPackage\(pkg\.id\)/, 'links the sibling guide');
  assert.match(jsx, /<Link to=\{cta\.href\} className="ui-button ui-button--glossy ui-button--md">/);
  assert.equal(GUIDES_TEXT.cta.href, '/hire/');
  assert.ok(!/style=\{\{/.test(jsx), 'no inline styles');
  assert.ok(!/>[A-Z][a-z]+ [a-z]+</.test(jsx), 'no literal copy in JSX');
  assert.ok(!/\b(window|document)\./.test(jsx), 'SSR-safe');
});

test('GuidesPage hub: grouped by package, links every guide and package', () => {
  const jsx = read('src/pages/guides/GuidesPage.jsx');
  assert.match(jsx, /packages\s*\.map\(\(pkg\) => \(\{ pkg, items: guidesForPackage\(pkg\.id\) \}\)\)/);
  assert.match(jsx, /to=\{guidePath\(item\.slug\)\}/);
  assert.match(jsx, /to=\{pkg\.detailHref\}/);
  assert.match(jsx, /guidesItemListSchema\(seo\.listName, guides\)/);
  assert.equal((jsx.match(/<h1\b/g) || []).length, 1);
  assert.ok(!/>[A-Z][a-z]+ [a-z]+</.test(jsx), 'no literal copy in JSX');
  noRefs(read('src/pages/guides/guides.css'), 'guides.css');
  const css = read('src/pages/guides/guides.css');
  assert.match(css, /\.guide-code__pre \{[\s\S]*?overflow-x: auto/, 'code scrolls inside itself at 375px');
  assert.match(css, /\.guide-table-wrap \{[\s\S]*?overflow-x: auto/, 'tables scroll inside themselves');
  assert.match(css, /\.guide-prose \{[\s\S]*?max-width: 70ch/, 'readable measure');
});

test('schemas: TechArticle for how-tos, Article for comparisons, ItemList for the hub', async () => {
  const { guideArticleSchema, guidesItemListSchema } = await import('../src/core/constants/seo/schemas.js');
  for (const guide of guides) {
    const pkg = findPackage(guide.pubName);
    const schema = guideArticleSchema(guide, pkg);
    assert.equal(schema['@type'], guide.kind === 'guide' ? 'TechArticle' : 'Article');
    assert.equal(schema.headline, guide.title);
    assert.equal(schema.url, `https://solithx.com/guides/${guide.slug}/`);
    assert.equal(schema.author.name, 'Hafiz Ali Abdullah');
    assert.equal(schema.datePublished, guide.datePublished);
    assert.equal(schema.dateModified, guide.dateModified);
    const about = [].concat(schema.about);
    assert.equal(about[0]['@type'], 'SoftwareSourceCode');
    assert.equal(about[0].url, `https://solithx.com/projects/${pkg.id}/`);
    if (guide.official) assert.equal(about[1].name, guide.official.name);
  }
  const list = guidesItemListSchema('Guides', guides);
  assert.equal(list.itemListElement.length, guides.length);
  assert.equal(list.url, 'https://solithx.com/guides/');
});

test('package pages and the footer link into the guides', () => {
  const jsx = read('src/pages/projects/PackageDetailPage.jsx');
  assert.match(jsx, /const packageGuides = guidesForPackage\(pkg\.id\);/);
  assert.match(jsx, /to=\{guidePath\(guide\.slug\)\}/);
  assert.match(jsx, /sections\.guides\b/);
  const explore = FOOTER_TEXT.columns.find((c) => c.id === 'explore').links.map((l) => l.label);
  assert.equal(explore[explore.indexOf('Projects') + 1], 'Guides', 'Guides sits after Projects in Explore');
  assert.ok(read('src/core/constants/index.js').includes("export * from './guides/guidesText.js';"));
  assert.ok(Object.isFrozen(GUIDES_TEXT));
});
