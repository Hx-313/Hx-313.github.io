import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { FOOTER_TEXT } from '../src/core/constants/navigation/footerText.js';

const read = (p) => readFileSync(resolve(p), 'utf8');

test('FOOTER_TEXT carries the wordmark, the routes, the socials and the colophon', () => {
  assert.equal(FOOTER_TEXT.wordmark, 'HX313');
  assert.ok(FOOTER_TEXT.navigation.length >= 8);
  for (const label of ['Projects', 'Services', 'Contact', 'How I Build']) {
    assert.ok(FOOTER_TEXT.navigation.some((item) => item.label === label), `${label} route`);
  }
  assert.ok(FOOTER_TEXT.navigation.every((item) => item.href.startsWith('/')));
  const urls = FOOTER_TEXT.socials.map((s) => s.url);
  assert.ok(urls.some((u) => u.includes('github.com/Hx-313')));
  assert.ok(urls.some((u) => u.includes('linkedin.com')));
  assert.ok(urls.some((u) => u.includes('instagram.com/ithx313')));
  assert.ok(FOOTER_TEXT.colophon.timezone.includes('PKT'));
  assert.ok(FOOTER_TEXT.colophon.copyright.includes('2026'));
});

test('SiteFooter renders the wordmark, routes and back-to-top from constants', () => {
  const jsx = read('src/modules/footer/presentation/SiteFooter.jsx');

  assert.match(jsx, /<footer className="site-footer" role="contentinfo" aria-label=\{FOOTER_TEXT\.aria\.footer\}>/);
  assert.match(jsx, /<p className="site-footer__wordmark">\{FOOTER_TEXT\.wordmark\}<\/p>/);
  assert.match(jsx, /<nav aria-label=\{FOOTER_TEXT\.aria\.sitemap\}>/);
  assert.match(jsx, /FOOTER_TEXT\.navigation\.map/);
  assert.match(jsx, /FOOTER_TEXT\.socials\.map/);
  assert.match(jsx, /href="#top" onClick=\{scrollToTop\}/);
  assert.match(jsx, /prefers-reduced-motion/, 'back to top jumps instead of scrolling under reduced motion');
  assert.ok(!/react-icons|footerData|<img/.test(jsx), 'no icon packs, data shim or logo image');
  assert.ok(!/Hafiz Ali Abdullah|Solithx|©/.test(jsx), 'colophon copy comes from constants');
});

test('footer.css is tokens and the spacing scale', () => {
  const css = read('src/modules/footer/presentation/footer.css');

  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(css), 'no hex colors');
  assert.ok(!/var\(--(ref|color|ithx)-/.test(css), 'roles only');
  assert.ok(!/\b\d*\.?\d+rem\b/.test(css.replace(/font-size:[^;]+;/g, '')), 'spacing from the --space scale');
  assert.match(css, /\.site-footer__wordmark\s*\{[\s\S]*?font-size: clamp\(4rem, 14vw, 12\.5rem\)/);
  assert.match(css, /\.site-footer__link\s*\{[\s\S]*?min-height: 44px/);
  assert.match(css, /\.site-footer__link:focus-visible,\s*\.site-footer__top:focus-visible\s*\{[\s\S]*?var\(--focus-ring\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
});
