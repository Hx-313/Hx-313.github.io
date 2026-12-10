import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PROJECTS_PAGE_TEXT } from '../src/core/constants/projects/projectsPageText.js';

const read = (p) => readFileSync(resolve(p), 'utf8');

test('CopyGuard deters copying and screenshots without blocking keyboard or assistive tech', () => {
  const jsx = read('src/shared/guard/CopyGuard.jsx');
  assert.match(jsx, /useEffect\(/, 'listeners attach after mount (SSR-safe)');
  for (const event of ['contextmenu', 'dragstart', 'copy', 'keyup', 'blur', 'focus', 'visibilitychange']) {
    assert.match(jsx, new RegExp("'" + event + "'"), event + ' is handled');
  }
  assert.match(jsx, /event\.key !== 'PrintScreen'/);
  assert.ok(jsx.includes("clipboardData.setData('text/plain', `${excerpt}\\n\\n${notice}`)"), 'copied text carries the notice');
  assert.ok(!/keydown|tabIndex|aria-hidden|user-select/.test(jsx), 'no key blocking, no hiding from screen readers');

  const css = read('src/shared/guard/copy-guard.css');
  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(css) && !/var\(--(ref|color|ithx)-/.test(css), 'roles only');
  assert.match(css, /content: attr\(data-watermark\)/, 'watermark text comes from the data attribute');
  assert.match(css, /-webkit-touch-callout: none/);
  assert.match(css, /\.is-shielded \[data-guard-media\] > \* \{\s*filter: blur/);
  assert.match(css, /@media print \{[\s\S]*?visibility: hidden/);
});

test('the projects page wraps its archive in the guard and marks every image', () => {
  const jsx = read('src/pages/projects/ProjectsPage.jsx');
  assert.match(jsx, /<CopyGuard notice=\{guard\.notice\} className="projects-page__inner">/);
  assert.equal((jsx.match(/data-guard-media data-watermark=\{guard\.watermark\}|data-guard-media\r?\n\s*data-watermark=\{guard\.watermark\}/g) || []).length, 2, 'featured and row media are guarded');
  assert.ok(PROJECTS_PAGE_TEXT.guard.watermark.includes('solithx.com'));
  assert.ok(PROJECTS_PAGE_TEXT.guard.notice.startsWith('Source: https://solithx.com/projects'));
});

test('app pages sit in the same guard, and their pictures are canvases kept away from crawlers', () => {
  const page = read('src/pages/projects/AppDetailPage.jsx');
  assert.ok(page.includes('<CopyGuard notice={guard.notice} className="app__inner">'));
  assert.ok(page.includes('const { guard } = PROJECTS_PAGE_TEXT;'), 'one watermark and notice for every project page');
  assert.equal((page.match(/data-guard-media/g) || []).length, 3, 'cover, figures and screens are guarded');

  const image = read('src/shared/guard/GuardedImage.jsx');
  assert.match(image, /<canvas[\s\S]*?role="img"[\s\S]*?aria-label=\{alt\}/, 'drawn into a canvas that keeps its description');
  assert.ok(!/^\s*<img\b/m.test(image), 'no <img> element, so the HTML carries no image address');
  assert.match(image, /useEffect\(/, 'loads after mount (SSR-safe)');
  assert.match(image, /new IntersectionObserver\(/, 'loads when near the viewport');

  const css = read('src/shared/guard/copy-guard.css');
  assert.match(css, /\[data-guard-media\] img,\s*\.copy-guard \[data-guard-media\] canvas \{\s*pointer-events: none/);
  assert.match(css, /prefers-reduced-motion: reduce\) \{\s*\.guarded-image \{\s*transition: none/);

  const robots = read('public/robots.txt');
  assert.equal((robots.match(/^Allow: \/\r?$/gm) || []).length, (robots.match(/^Disallow: \/assets\/shots\/\r?$/gm) || []).length, 'every crawler group is kept out of the shots folder');
  const vercel = JSON.parse(read('vercel.json'));
  const rule = vercel.headers.find(({ source }) => source === '/assets/shots/(.*)');
  assert.deepEqual(rule.headers.map(({ key }) => key), ['X-Robots-Tag', 'Cross-Origin-Resource-Policy']);
});
