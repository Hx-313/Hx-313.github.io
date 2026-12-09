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
