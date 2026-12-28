import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const tokensCss = readFileSync(resolve('src/shared/theme/tokens.css'), 'utf8');

// Collect declarations from the first block that matches a selector.
function block(selector) {
  const start = tokensCss.indexOf(`${selector} {`);
  assert.notEqual(start, -1, `missing block ${selector}`);
  const body = tokensCss.slice(start, tokensCss.indexOf('}', start));
  return Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

const root = block(':root');

function hex(vars, name) {
  let value = vars[name];
  for (let i = 0; value?.startsWith('var(') && i < 5; i += 1) value = vars[value.slice(4, -1).trim()];
  assert.match(value ?? '', /^#[0-9A-Fa-f]{6}$/, `${name} must resolve to a hex color`);
  return value;
}

function contrast(a, b) {
  const lum = (h) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

test('v2 reference palette matches the approved direction', () => {
  assert.match(tokensCss, /--ref-ink:\s*#141414;/);
  assert.match(tokensCss, /--ref-paper:\s*#F6F5F0;/);
  assert.match(tokensCss, /--ref-night:\s*#0F0F1A;/);
  assert.match(tokensCss, /--ref-night-raised:\s*#181928;/);
  assert.match(tokensCss, /--ref-blue:\s*#1F3DFF;/);
  assert.match(tokensCss, /--ref-brand:\s*#0F352E;/, 'brand green stays the primary color');
  assert.match(tokensCss, /--brand-plate:\s*var\(--ref-brand-lo\);/);
  for (const [name, value] of Object.entries({ lime: 'D4F27A', yellow: 'F9D35C', pink: 'F7A6C8', sky: 'A9CCF7', mint: '9FE3C1' })) {
    assert.match(tokensCss, new RegExp(`--ref-${name}:\\s*#${value};`));
  }
  assert.match(tokensCss, /--font-display:\s*"Bricolage Grotesque"/);
  assert.match(tokensCss, /--font-body:\s*"Geist"/);
  assert.match(tokensCss, /--font-mono:\s*"Geist Mono"/);
  assert.match(tokensCss, /--font-hand:\s*"Caveat"/);
  assert.match(tokensCss, /--lift:\s*0 4px 0 var\(--lift-color\);/);
  assert.match(tokensCss, /--glossy-bg:\s*radial-gradient\(130% 120% at 50% 0%/);
});

test('the site is dark only: one set of colours, no switch, no stored choice (owner, 2026-12-28)', () => {
  const read = (p) => readFileSync(resolve(p), 'utf8');
  assert.match(tokensCss, /:root \{\s*color-scheme: dark;/, 'form controls and scrollbars are dark too');
  assert.match(tokensCss, /--surface:\s*var\(--ref-night\);/);
  assert.match(tokensCss, /--on-surface:\s*var\(--ref-bone\);/);
  assert.doesNotMatch(tokensCss, /data-theme|prefers-color-scheme/);
  for (const file of ['src/shared/theme/useTheme.js', 'src/shared/theme/ThemeToggle.jsx']) assert.equal(existsSync(resolve(file)), false, `${file} is retired`);
  for (const file of ['index.html', 'src/app/Layout.jsx', 'src/modules/home/presentation/header/SiteHeader.jsx', 'src/modules/home/presentation/header/header.css', 'src/core/constants/navigation/headerText.js', 'src/shared/background/AmbientBackground.jsx']) {
    assert.doesNotMatch(read(file), /data-theme|portfolio-theme|prefers-color-scheme|theme-?toggle|setTheme/i, `${file} has no theme switching left`);
  }
});

test('every text/background role pair passes 4.5:1', () => {
  const pairs = [
    ['--on-surface', '--surface'],
    ['--on-surface', '--surface-raised'],
    ['--on-surface', '--surface-container'],
    ['--on-surface-muted', '--surface'],
    ['--on-surface-muted', '--surface-raised'],
    ['--on-surface-muted', '--surface-container'],
    ['--on-surface-inverse', '--surface-inverse'],
    ['--primary', '--surface'],
    ['--primary', '--surface-raised'],
    ['--on-primary', '--primary'],
    ['--on-primary-container', '--primary-container'],
    ['--on-secondary', '--secondary'],
    ['--secondary', '--surface'],
    ['--success', '--surface'],
    ['--danger', '--surface'],
    ['--warning', '--surface'],
    ...['--pastel-lime', '--pastel-yellow', '--pastel-pink', '--pastel-sky', '--pastel-mint', '--pastel-periwinkle', '--pastel-peach', '--pastel-aqua', '--pastel-coral']
      .flatMap((pastel) => [['--on-pastel', pastel], ['--on-pastel-muted', pastel]]),
  ];
  for (const [fg, bg] of pairs) {
    const ratio = contrast(hex(root, fg), hex(root, bg));
    assert.ok(ratio >= 4.5, `${fg} on ${bg} is ${ratio.toFixed(2)}:1`);
  }
  assert.ok(contrast('#FFFFFF', hex(root, '--ref-brand-hi')) >= 4.5, 'white on the light end of the glossy pill');
});

test('the browser is told the page is dark before any CSS loads', () => {
  const indexHtml = readFileSync(resolve('index.html'), 'utf8');
  assert.match(indexHtml, /<meta name="theme-color" content="#0F0F1A"/);
  assert.match(indexHtml, /<meta name="color-scheme" content="dark"/, 'no white flash while the page loads');
  assert.match(tokensCss, /--ref-night:\s*#0F0F1A;/i);
  assert.match(readFileSync(resolve('public/site.webmanifest'), 'utf8'), /"theme_color": "#0F0F1A"/);
});

test('fonts are self-hosted: preloaded, declared in tokens, licensed, nothing from Google', () => {
  const indexHtml = readFileSync(resolve('index.html'), 'utf8');
  const tokens = readFileSync(resolve('src/shared/theme/tokens.css'), 'utf8');
  assert.ok(!/fonts\.(googleapis|gstatic)\.com/.test(indexHtml + tokens), 'no Google Fonts requests');
  for (const file of ['bricolage-grotesque-v10-latin.woff2', 'geist-v5-latin.woff2']) {
    assert.ok(indexHtml.includes(`<link rel="preload" href="%BASE_URL%fonts/${file}" as="font" type="font/woff2" crossorigin />`), `${file} preloaded`);
  }
  const urls = [...tokens.matchAll(/url\("\/fonts\/([^"]+)"\)/g)].map((m) => m[1]);
  assert.equal(urls.length, 8, 'four families x Latin and Latin-Extended');
  for (const file of urls) assert.ok(existsSync(resolve('public/fonts', file)), `${file} exists`);
  for (const family of ['Bricolage Grotesque', 'Geist', 'Geist Mono', 'Caveat']) {
    assert.ok(tokens.includes(`font-family: "${family}";`), `${family} declared`);
  }
  assert.equal((readFileSync(resolve('public/fonts/OFL.txt'), 'utf8').match(/SIL OPEN FONT LICENSE Version 1\.1/g) || []).length, 4, 'all four OFL licences ship');
});
