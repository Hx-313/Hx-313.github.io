import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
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
  assert.match(copy, /answer:\n\s+'Hafiz Ali Abdullah is a freelance Flutter and Node\.js developer/);
  assert.match(read('src/core/constants/navigation/footerText.js'), /label: 'Hire me', href: '\/hire\/'/);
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
