import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (p) => readFileSync(resolve(p), 'utf8');

test('the share image is a 1200×630 PNG small enough for WhatsApp, and every tag points at it', () => {
  const file = resolve('public/og-image.png');
  assert.ok(existsSync(file), 'public/og-image.png exists');
  const png = readFileSync(file);
  assert.equal(png.readUInt32BE(16), 1200, 'width');
  assert.equal(png.readUInt32BE(20), 630, 'height');
  assert.ok(statSync(file).size < 300 * 1024, 'under 300 KB so WhatsApp shows it');
  assert.ok(!existsSync(resolve('public/og-image.svg')), 'the SVG card is retired: social apps do not render SVG previews');

  const seo = read('src/shared/seo/SEO.jsx');
  assert.match(seo, /const shareImageUrl = 'https:\/\/solithx\.com\/og-image\.png';/);
  assert.match(seo, /<meta property="og:image:type" content="image\/png" \/>/);
  const html = read('index.html');
  assert.ok(!html.includes('og-image.svg'), 'index.html fallback tags use the PNG');
  assert.equal((html.match(/og-image\.png/g) || []).length, 2, 'og:image and twitter:image');
});
