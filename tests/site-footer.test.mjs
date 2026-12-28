import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { FOOTER_TEXT } from '../src/core/constants/navigation/footerText.js';

const read = (p) => readFileSync(resolve(p), 'utf8');

test('FOOTER_TEXT carries the pitch, the link columns, Connect and the lower bar', () => {
  assert.ok(FOOTER_TEXT.pitch.length > 40 && FOOTER_TEXT.cta.href === '/contact/');
  assert.deepEqual(FOOTER_TEXT.columns.map((c) => c.id), ['explore', 'capabilities', 'work']);
  const links = FOOTER_TEXT.columns.flatMap((c) => c.links);
  for (const label of ['Projects', 'Services', 'Contact', 'How I Build', 'WOS']) {
    assert.ok(links.some((item) => item.label === label), `${label} link`);
  }
  assert.ok(links.every((item) => item.href.startsWith('/')), 'footer routes stay on site');
  assert.equal(FOOTER_TEXT.connect.email.href, `mailto:${FOOTER_TEXT.connect.email.label}`);
  const urls = FOOTER_TEXT.socials.map((s) => s.url);
  assert.ok(urls.some((u) => u.includes('github.com/Hx-313')));
  assert.ok(urls.some((u) => u.includes('linkedin.com')));
  assert.ok(urls.some((u) => u.includes('instagram.com/ithx313')));
  assert.ok(FOOTER_TEXT.colophon.timezone.includes('PKT'));
  assert.ok(FOOTER_TEXT.colophon.copyright.includes('2026'));
});

test('SiteFooter: logo, columns, Connect and the lower bar, all from constants', () => {
  const jsx = read('src/modules/footer/presentation/SiteFooter.jsx');
  assert.match(jsx, /<footer className="site-footer" role="contentinfo" aria-label=\{FOOTER_TEXT\.aria\.footer\}>/);
  assert.match(jsx, /<BrandLogo size="lg" decorative \/>/, 'the footer leads with the ITHX logo');
  assert.match(jsx, /<nav className="site-footer__columns" aria-label=\{FOOTER_TEXT\.aria\.sitemap\}>/);
  assert.match(jsx, /FOOTER_TEXT\.columns\.map/);
  assert.match(jsx, /FOOTER_TEXT\.socials\.map/);
  assert.match(jsx, /<div className="site-footer__bar">/, 'the lower bar is present');
  assert.match(jsx, /<Link to=\{FOOTER_TEXT\.colophon\.privacy\.href\}/, 'the privacy page is one click from every page');
  assert.match(jsx, /href="#top" onClick=\{scrollToTop\}/);
  assert.match(jsx, /prefers-reduced-motion/, 'back to top jumps instead of scrolling under reduced motion');
  assert.ok(!/react-icons|footerData/.test(jsx), 'no icon packs or data shim');
  assert.ok(!/Hafiz Ali Abdullah|Solithx|©/.test(jsx), 'colophon copy comes from constants');
  assert.ok(existsSync(resolve('public/brand/ithx-logo-360.webp')) && existsSync(resolve('public/brand/ithx-logo-720.webp')));
});

test('footer.css is tokens and the spacing scale, on the brand plate', () => {
  const css = read('src/modules/footer/presentation/footer.css');
  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(css), 'no hex colors');
  assert.ok(!/var\(--(ref|color|ithx)-/.test(css), 'roles only');
  assert.ok(!/\b\d*\.?\d+rem\b/.test(css.replace(/font-size:[^;]+;/g, '')), 'spacing from the --space scale');
  assert.match(css, /\.site-footer \{[\s\S]*?background: var\(--brand-plate\)/);
  assert.match(css, /\.site-footer__link \{[\s\S]*?min-height: 44px/);
  assert.match(css, /\.site-footer__link:focus-visible,[\s\S]*?var\(--brand-plate-accent\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
});
