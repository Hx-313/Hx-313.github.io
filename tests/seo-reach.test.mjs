import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (p) => readFileSync(resolve(p), 'utf8');
const UPWORK = 'https://www.upwork.com/freelancers/~0179945c6161e50e59';

test('canonical, schema and sitemap URLs share one trailing-slash rule', async () => {
  const { pageUrl } = await import('../src/core/constants/seo/schemas.js');
  assert.equal(pageUrl('/'), 'https://solithx.com/');
  assert.equal(pageUrl('/about'), 'https://solithx.com/about/');
  assert.equal(pageUrl('/projects/wos/'), 'https://solithx.com/projects/wos/');
  assert.equal(pageUrl('/projects#readmate'), 'https://solithx.com/projects/#readmate');
  assert.match(read('src/shared/seo/SEO.jsx'), /const canonicalUrl = pageUrl\(pathname\);/);

  const locs = [...read('public/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(locs.length >= 16);
  for (const loc of locs) assert.ok(loc.endsWith('/'), `${loc} ends in /`);
  assert.ok(locs.includes('https://solithx.com/hire/'));
});

test('index.html leaves title, description and social tags to each page', () => {
  const html = read('index.html');
  assert.ok(!/<title>|name="description"|property="og:/.test(html), 'no template copies that contradict <SEO>');
});

test('unknown URLs get a real 404 and the host keeps trailing slashes', () => {
  assert.match(read('package.json'), /"postbuild": "node scripts\/copy-404\.mjs"/);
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
  assert.match(read('src/app/App.jsx'), /\{ path: 'hire', element: <HirePage \/> \}/);
  const page = read('src/pages/hire/HirePage.jsx');
  assert.match(page, /hireServiceSchema\(builds\.items\)/);
  assert.match(page, /faqSchema\(faq\.items\)/);
  assert.match(page, /<h1 id="hire-heading"/);
  const copy = read('src/core/constants/hire/hireText.js');
  assert.match(copy, /answer:\n\s+'Hafiz Ali Abdullah is a freelance Flutter and Node\.js developer/);
  assert.match(read('src/core/constants/navigation/footerText.js'), /label: 'Hire me', href: '\/hire'/);
  assert.match(read('public/llms.txt'), /Hire page: https:\/\/solithx\.com\/hire\//);
});

test('the Upwork profile is linked from the footer, contact page, Hire page and Person schema', () => {
  assert.match(read('src/core/constants/links.js'), new RegExp(`upwork: '${UPWORK.replace(/[.~]/g, '\\$&')}'`));
  assert.match(read('src/core/constants/navigation/footerText.js'), /id: 'upwork'/);
  assert.match(read('src/core/constants/contact/contactText.js'), /id: 'upwork'/);
  assert.match(read('src/core/constants/hire/hireText.js'), /upwork: Object\.freeze\(\{ label: 'Hire me on Upwork', href: siteLinks\.upwork \}\)/);
  assert.ok(read('index.html').includes(UPWORK), 'site-wide Person sameAs');
  assert.ok(read('public/llms.txt').includes(UPWORK));
});
