import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { packages, findPackage } from '../src/data/packages.js';
import { PACKAGES_TEXT } from '../src/core/constants/projects/packagesText.js';
import { packageLinks } from '../src/core/constants/links.js';

const read = (p) => readFileSync(resolve(p), 'utf8');
const noRefs = (css, name) => {
  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(css), `${name}: no hex colors`);
  assert.ok(!/var\(--(ref|color|ithx)-/.test(css), `${name}: roles only`);
  assert.ok(!/\b\d*\.?\d+rem\b/.test(css.replace(/font-size:[^;]+;/g, '')), `${name}: spacing from the --space scale`);
};
const PUB_NAMES = ['smart_google_ads', 'smart_inapp_purchase', 'flutter_local_smart_notifications'];

test('three package records at /projects/<pub-name>, complete and data-driven', () => {
  assert.deepEqual(packages.map((p) => p.id), PUB_NAMES);
  for (const pkg of packages) {
    assert.equal(pkg.kind, 'package');
    assert.equal(pkg.name, pkg.id, 'the pub name is the display name');
    assert.equal(pkg.detailHref, `/projects/${pkg.id}/`);
    assert.match(pkg.tone, /^(lime|yellow|pink|sky|mint|periwinkle|peach|aqua|coral)$/);
    assert.ok(pkg.summary.length > 60 && pkg.summary.length < 200, `${pkg.id} summary is a one-liner`);
    assert.ok(pkg.problem.length > 120, `${pkg.id} explains the problem`);
    assert.equal(pkg.features.length, 6, `${pkg.id} lists six features`);
    assert.equal(pkg.quickStart.length, 4, `${pkg.id} has four quick-start steps`);
    assert.ok(pkg.useCases.length >= 3 && pkg.faq.length >= 3 && pkg.platformSupport.length >= 3);
    assert.equal(pkg.quickStart[0].code, `flutter pub add ${pkg.id}`);
    for (const row of pkg.platformSupport) assert.match(row.level, /^(full|partial|none)$/);
    assert.equal(pkg.license, 'MIT');
    assert.equal(pkg.links, packageLinks[pkg.id], 'links come from links.js');
    assert.equal(pkg.links.pub, `https://pub.dev/packages/${pkg.id}`);
    assert.match(pkg.links.repo, /^https:\/\/github\.com\/Hx-313\//);
    assert.equal(pkg.links.issues, `${pkg.links.repo}/issues`);
    for (const id of pkg.related) assert.ok(findPackage(id) && id !== pkg.id, `${pkg.id} relates to another package`);
  }
});

test('live pub.dev stats come from the snapshot the prebuild script refreshes', () => {
  const stats = JSON.parse(read('src/data/pubStats.json'));
  assert.match(stats.source, /^https:\/\/pub\.dev\/api\/packages$/);
  for (const name of PUB_NAMES) {
    const s = stats.packages[name];
    assert.ok(s, `${name} in the snapshot`);
    assert.match(s.version, /^\d+\.\d+\.\d+/);
    assert.ok(Number.isInteger(s.grantedPoints) && Number.isInteger(s.maxPoints) && s.grantedPoints <= s.maxPoints);
    assert.ok(Number.isInteger(s.likeCount) && Number.isInteger(s.downloadCount30Days));
    assert.ok(!Number.isNaN(Date.parse(s.published)));
    assert.deepEqual(findPackage(name).stats, s, 'records read the snapshot, never typed numbers');
  }
  const script = read('scripts/fetch-pub-stats.mjs');
  assert.match(script, /pub\.dev\/api\/packages/);
  assert.match(script, /\/score`/, 'reads the score endpoint');
  assert.match(script, /keeping the committed snapshot/, 'offline builds keep the file');
  const pkgJson = JSON.parse(read('package.json'));
  assert.equal(pkgJson.scripts.prebuild, 'node scripts/fetch-pub-stats.mjs');
  assert.equal(pkgJson.scripts['pub-stats'], 'node scripts/fetch-pub-stats.mjs');
  const data = read('src/data/packages.js');
  assert.ok(!/downloadCount30Days: \d|grantedPoints: \d|likeCount: \d/.test(data), 'no hard-coded stats in the records');
});

test('package routes are pre-rendered, listed and described', () => {
  const app = read('src/app/App.jsx');
  assert.ok(app.includes("appPages.map(({ id }) => `/projects/${id}`)"), 'every app page is pre-rendered from the data');
  assert.ok(app.includes("packages.map(({ id }) => `/projects/${id}`)"), 'every package is pre-rendered from the data');
  const llms = read('public/llms.txt');
  const llmsFull = read('public/llms-full.txt');
  for (const name of PUB_NAMES) {
    assert.ok(findPackage(name), `${name} is a package record, so it is pre-rendered and in the generated sitemap`);
    assert.ok(llms.includes(`### ${name}`) && llmsFull.includes(`### ${name}`), `${name} in llms files`);
  }
  const detail = read('src/pages/projects/ProjectDetailPage.jsx');
  assert.match(detail, /const pkg = findPackage\(slug\);\s*if \(pkg\) return <PackageDetailPage pkg=\{pkg\} \/>;/, 'package slugs render the package page');
});

test('PackageDetailPage: install pill, live stats, sections, schemas, copy from constants', () => {
  const jsx = read('src/pages/projects/PackageDetailPage.jsx');
  assert.match(jsx, /<Card variant="filled" tone=\{pkg\.tone\} className="pkg-hero">/);
  assert.match(jsx, /<CopyButton\s+text=\{installCommand\}/, 'the install command has a copy button');
  assert.match(jsx, /install\.command\(pkg\.id\)/);
  assert.match(jsx, /softwareSourceCodeSchema\(pkg\)/);
  assert.match(jsx, /faqSchema\(pkg\.faq\)/);
  assert.match(jsx, /breadcrumbSchema\(/);
  assert.match(jsx, /SEO_TEXT\.packageSuffix/);
  assert.match(jsx, /<dl className="pkg-stats" aria-label=\{statsText\.heading\}>/);
  assert.match(jsx, /formatDate\(pkg\.stats\.published\)/);
  assert.match(jsx, /getUTCDate\(\)/, 'dates are formatted deterministically for SSR');
  assert.match(jsx, /<table className="pkg-table">[\s\S]*?<th scope="col">[\s\S]*?<th scope="row">/, 'platform support is a real table');
  assert.match(jsx, /<dl className="pkg-faq">/);
  assert.match(jsx, /<StartLink request=\{request\}>/, 'the hero offers the integration work');
  for (const key of ['problem', 'features', 'quickStart', 'useCases', 'platforms', 'faq', 'related']) assert.match(jsx, new RegExp(`sections\\.${key}\\b`));
  assert.ok(!/style=\{\{/.test(jsx), 'no inline styles');
  assert.ok(!/>[A-Z][a-z]+ [a-z]+</.test(jsx), 'no literal copy in JSX');
  assert.ok(!/'Supported'|'Install'|'Copy'/.test(jsx), 'labels come from PACKAGES_TEXT');
  assert.equal(PACKAGES_TEXT.chapter.index, '02');
  assert.equal(PACKAGES_TEXT.install.command('x'), 'flutter pub add x');
  noRefs(read('src/pages/projects/package-detail.css'), 'package-detail.css');
  assert.match(read('src/pages/projects/package-detail.css'), /\.pkg-table-wrap \{[\s\S]*?overflow-x: auto/, 'the table scrolls at 375px');
});

test('only the notifications package leads with its how-to guide', async () => {
  const { findGuide } = await import('../src/data/guides.js');
  assert.deepEqual(packages.filter((p) => p.leadGuide).map((p) => p.id), ['flutter_local_smart_notifications']);
  const { leadGuide, id } = findPackage('flutter_local_smart_notifications');
  assert.equal(findGuide(leadGuide.slug).pubName, id);
  const jsx = read('src/pages/projects/PackageDetailPage.jsx');
  assert.ok(jsx.indexOf('pkg-lead-guide') < jsx.indexOf('className="pkg-facts"'), 'it sits near the top');
});

test('schemas describe packages as SoftwareSourceCode with a FAQPage', async () => {
  const { softwareSourceCodeSchema, faqSchema, projectsItemListSchema } = await import('../src/core/constants/seo/schemas.js');
  const schema = softwareSourceCodeSchema(packages[0]);
  assert.equal(schema['@type'], 'SoftwareSourceCode');
  assert.equal(schema.programmingLanguage, 'Dart');
  assert.equal(schema.runtimePlatform, 'Flutter');
  assert.equal(schema.codeRepository, packages[0].links.repo);
  assert.equal(schema.license, 'https://opensource.org/licenses/MIT');
  assert.equal(schema.version, packages[0].stats.version);
  assert.equal(schema.url, `https://solithx.com/projects/${packages[0].id}/`);
  const faq = faqSchema(packages[0].faq);
  assert.equal(faq['@type'], 'FAQPage');
  assert.equal(faq.mainEntity.length, packages[0].faq.length);
  const list = projectsItemListSchema([{ name: 'A', id: 'a', detailHref: '/projects/a' }, { name: 'B', id: 'b' }]);
  assert.deepEqual(list.itemListElement.map((i) => i.url), ['https://solithx.com/projects/a/', 'https://solithx.com/projects/#b']);
});

test('archive filter and home open-source row are wired to the package records', () => {
  const archive = read('src/pages/projects/ProjectsPage.jsx');
  assert.match(archive, /const archiveRecords = \[\.\.\.showcaseProjects, \.\.\.appPages, \.\.\.packages\];/);
  assert.match(archive, /const FILTER_KINDS = \['all', 'app', 'package', 'system'\];/);
  assert.match(archive, /<Pill as="div" role="group" aria-label=\{filter\.aria\} className="archive-filter">/);
  assert.match(archive, /aria-pressed=\{value === kind\}/);
  assert.match(archive, /archive-card__media--mark/, 'packages get a name mark instead of a screenshot');
  assert.match(archive, /aria-live="polite"/, 'the count announces filter changes');
  const data = read('src/data/projects.js');
  assert.equal((data.match(/kind: 'app'/g) || []).length, 4, 'four home apps; archive app records live in appPages.js');
  assert.equal((data.match(/kind: 'system'/g) || []).length, 2, 'WOS on the home list and in the archive');
  assert.match(data, /id: 'wos',\s*kind: 'system',\s*detailHref: '\/projects\/wos\/',\s*summary:/, 'WOS has an archive record');

  const work = read('src/modules/home/presentation/work/WorkSection.jsx');
  assert.match(work, /import \{ packages \} from '\.\.\/\.\.\/\.\.\/\.\.\/data\/packages\.js';/);
  assert.match(work, /<h3 id="work-oss-heading" className="work-oss__title">\{WORK_TEXT\.openSource\.heading\}<\/h3>/);
  assert.match(work, /<Card variant="outlined" interactive className="work-oss-card">/);
  assert.match(work, /<Link className="ui-card__link" to=\{pkg\.detailHref\}>\{pkg\.name\}<\/Link>/);
  assert.match(work, /v\{pkg\.stats\.version\}/, 'the row shows the live version');
  const workCss = read('src/modules/home/presentation/work/work.css');
  assert.match(workCss, /@media \(min-width: 768px\)[\s\S]*\.work-oss__grid \{\s*grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/);
  assert.ok(existsSync(resolve('src/shared/ui/CopyButton.jsx')));
});
