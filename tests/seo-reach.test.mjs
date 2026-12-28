import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (p) => readFileSync(resolve(p), 'utf8');
const UPWORK = 'https://www.upwork.com/freelancers/~0179945c6161e50e59';

test('every title and description fits a search result without being cut off', async () => {
  const { SEO_TEXT } = await import('../src/core/constants/seo/seoText.js');
  for (const key of Object.keys(SEO_TEXT).filter((k) => k.endsWith('Title'))) {
    assert.ok(SEO_TEXT[key].length <= 60, `${key} is ${SEO_TEXT[key].length} chars`);
  }
  for (const key of Object.keys(SEO_TEXT).filter((k) => k.endsWith('Description'))) {
    assert.ok(SEO_TEXT[key].length >= 110 && SEO_TEXT[key].length <= 165, `${key} is ${SEO_TEXT[key].length} chars`);
  }
  const { packages } = await import('../src/data/packages.js');
  const page = read('src/pages/projects/PackageDetailPage.jsx');
  assert.ok(page.includes('return full.length <= 60 ? full : `${name} — ${SEO_TEXT.packageSuffixShort}`;'), 'long package names use the short suffix');
  for (const { name } of packages) assert.ok(`${name} — ${SEO_TEXT.packageSuffixShort}`.length <= 60, `${name} title fits`);
  const { guides } = await import('../src/data/guides.js');
  for (const g of guides) assert.ok(g.description.length >= 110 && g.description.length <= 165, `${g.slug} description is ${g.description.length} chars`);
  assert.match(read('package.json'), /"seo:audit": "node scripts\/seo-audit\.mjs dist"/);
});

test('pages that lack a next step get one: About and WOS point to booking/contact and hire', async () => {
  const { ABOUT_TEXT } = await import('../src/core/constants/about/aboutText.js');
  const { scheduleLink } = await import('../src/core/constants/links.js');
  assert.equal(ABOUT_TEXT.pageCta.primary.href, scheduleLink);
  assert.equal(ABOUT_TEXT.pageCta.secondary.href, '/hire/');
  assert.ok(read('src/pages/about/AboutPage.jsx').includes('className="about-page-cta ui-cta"'));
  const { PROJECT_CTA_TEXT } = await import('../src/core/constants/projects/projectCtaText.js');
  assert.equal(PROJECT_CTA_TEXT.start.href, '/contact/');
  assert.equal(PROJECT_CTA_TEXT.hire.href, '/hire/');
  assert.equal(PROJECT_CTA_TEXT.call.href, scheduleLink);
  assert.match(read('src/pages/projects/wos.jsx'), /<ProjectCtaPanel /);
});

test('Cloudflare Workers serves a real 404 for unknown URLs, never the home page', () => {
  const config = JSON.parse(read('wrangler.jsonc').replace(/^\s*\/\/.*$/gm, ''));
  assert.equal(config.name, 'hx-313-github-io', 'same Worker as the existing Workers Build');
  assert.equal(config.assets.directory, './dist');
  assert.equal(config.assets.not_found_handling, '404-page', 'not the single-page-app fallback (soft 404)');
  assert.equal(config.assets.html_handling, 'auto-trailing-slash');
  assert.match(read('scripts/copy-404.mjs'), /copyFileSync\(source, 'dist\/404\.html'\)/);
});

test('canonical, schema and sitemap URLs share one trailing-slash rule', async () => {
  const { pageUrl } = await import('../src/core/constants/seo/schemas.js');
  assert.equal(pageUrl('/'), 'https://solithx.com/');
  assert.equal(pageUrl('/about'), 'https://solithx.com/about/');
  assert.equal(pageUrl('/projects/wos/'), 'https://solithx.com/projects/wos/');
  assert.equal(pageUrl('/projects#readmate'), 'https://solithx.com/projects/#readmate');
  assert.match(read('src/shared/seo/SEO.jsx'), /const canonicalUrl = pageUrl\(pathname\);/);

  // The sitemap is generated from the pre-rendered pages after every build, never kept by hand.
  const sitemap = read('scripts/build-sitemap.mjs');
  assert.ok(sitemap.includes("writeFileSync(join(DIST, 'sitemap.xml'), xml)"));
  assert.ok(sitemap.includes("return dir ? `/${dir}/` : '/';"), 'every URL ends in /');
  assert.match(sitemap, /noindex/, 'the 404 page is left out');
  assert.ok(!existsSync(resolve('public/sitemap.xml')), 'no stale hand-kept copy in public/');
});

test('index.html leaves title, description and social tags to each page', () => {
  const html = read('index.html');
  assert.ok(!/<title>|name="description"|property="og:/.test(html), 'no template copies that contradict <SEO>');
});

test('unknown URLs get a real 404 and the host keeps trailing slashes', () => {
  assert.match(read('package.json'), /"postbuild": "node scripts\/copy-404\.mjs && node scripts\/build-sitemap\.mjs"/);
  assert.match(read('scripts/copy-404.mjs'), /copyFileSync\(source, 'dist\/404\.html'\)/);
  const vercel = JSON.parse(read('vercel.json'));
  assert.equal(vercel.trailingSlash, true);
  assert.equal(vercel.rewrites, undefined, 'no catch-all rewrite to the homepage');
});

test('robots.txt names the AI search crawlers and Bing, and IndexNow is wired', () => {
  const robots = read('public/robots.txt');
  for (const bot of ['Bingbot', 'OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot', 'Applebot']) {
    assert.match(robots, new RegExp(`User-agent: ${bot}\\r?\nAllow: /`, 'm'), bot);
  }
  assert.match(read('package.json'), /"indexnow": "node scripts\/indexnow\.mjs"/);
});

test('the /hire page answers a planner in one quotable block, with FAQ and Service schema', () => {
  assert.ok(read('src/app/App.jsx').includes("{ path: 'hire', lazy: page(() => import('../pages/hire/HirePage.jsx')) }"));
  const page = read('src/pages/hire/HirePage.jsx');
  assert.match(page, /hireServiceSchema\(builds\.items\)/);
  assert.match(page, /faqSchema\(faq\.items\)/);
  assert.match(page, /<h1 id="hire-heading"/);
  const copy = read('src/core/constants/hire/hireText.js');
  assert.match(copy, /answer:\r?\n\s+'Hafiz Ali Abdullah is a freelance Flutter developer who builds production mobile apps for Android and iOS/);
  assert.match(read('src/core/constants/navigation/footerText.js'), /label: 'Hire me', href: '\/hire\/'/);
  assert.match(read('public/llms.txt'), /Hire page: https:\/\/solithx\.com\/hire\//);
});

test('the Upwork profile is linked from the footer, contact page and Person schema', () => {
  assert.match(read('src/core/constants/links.js'), new RegExp(`upwork: '${UPWORK.replace(/[.~]/g, '\\$&')}'`));
  assert.match(read('src/core/constants/navigation/footerText.js'), /id: 'upwork'/);
  assert.match(read('src/core/constants/contact/contactText.js'), /id: 'upwork'/);
  assert.ok(read('index.html').includes(UPWORK), 'site-wide Person sameAs');
  assert.ok(read('public/llms.txt').includes(UPWORK));
});

test('entity: Person and ProfessionalService tie the name, Solithx and Flutter to a Rawalpindi base, serving worldwide', async () => {
  const { personSchema, profilePageSchema, hireServiceSchema, PERSON_ID, BUSINESS_ID } = await import(
    '../src/core/constants/seo/schemas.js'
  );
  assert.equal(personSchema['@id'], PERSON_ID);
  assert.equal(personSchema.homeLocation.address.addressLocality, 'Rawalpindi');
  assert.deepEqual(personSchema.worksFor, { '@id': BUSINESS_ID });
  assert.equal(profilePageSchema.mainEntity['@id'], PERSON_ID);
  assert.ok(personSchema.sameAs.includes('https://www.instagram.com/ithx313/'));
  assert.equal(hireServiceSchema([]).provider['@id'], BUSINESS_ID);
  assert.equal(hireServiceSchema([]).areaServed, 'Worldwide');

  const blocks = [...read('index.html').matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const person = blocks.find((b) => b['@type'] === 'Person');
  const business = blocks.find((b) => b['@type'] === 'ProfessionalService');
  assert.equal(person['@id'], PERSON_ID);
  assert.equal(person.homeLocation.address.addressLocality, 'Rawalpindi');
  assert.equal(business['@id'], BUSINESS_ID);
  assert.equal(business.address.addressLocality, 'Rawalpindi');
  assert.equal(business.name, 'Solithx');
  assert.equal(business.areaServed, 'Worldwide');
  assert.deepEqual(business.founder, { '@id': PERSON_ID });
  assert.ok(person.hasCreativeWork.some((w) => w.url === 'https://pub.dev/packages/smart_inapp_purchase'));
  assert.match(read('public/llms.txt'), /- Location: Based in Rawalpindi, Pakistan \(UTC\+5\); works remotely with clients worldwide/);
});
