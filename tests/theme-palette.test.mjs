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
const dark = { ...root, ...block(":root[data-theme='dark']") };
const light = root;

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
  assert.match(tokensCss, /--primary:\s*var\(--ref-brand\);/);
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

test('dark roles are identical for explicit dark and system-dark', () => {
  const media = tokensCss.slice(tokensCss.indexOf('@media (prefers-color-scheme: dark)'));
  const systemDark = Object.fromEntries([...media.slice(0, media.indexOf('}')).matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
  assert.deepEqual(systemDark, block(":root[data-theme='dark']"), 'keep both dark blocks in sync');
});

test('every text/background role pair passes 4.5:1 in both themes', () => {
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
  for (const [themeName, vars] of [['light', light], ['dark', dark]]) {
    for (const [fg, bg] of pairs) {
      const ratio = contrast(hex(vars, fg), hex(vars, bg));
      assert.ok(ratio >= 4.5, `${themeName}: ${fg} on ${bg} is ${ratio.toFixed(2)}:1`);
    }
  }
  assert.ok(contrast('#FFFFFF', hex(root, '--ref-brand-hi')) >= 4.5, 'white on the light end of the glossy pill');
});

test('theme-color meta stays in sync with the theme hook', () => {
  const useThemeJs = readFileSync(resolve('src/shared/theme/useTheme.js'), 'utf8');
  const indexHtml = readFileSync(resolve('index.html'), 'utf8');
  assert.match(useThemeJs, /meta\[name="theme-color"\]/);
  // Dark is the default theme: the static value is the dark page background, and the hook keeps it in
  // step from the live --surface token (the retired --color-background alias resolved to nothing).
  assert.match(indexHtml, /<meta name="theme-color" content="#0F0F1A"/);
  assert.match(indexHtml, /<html lang="en" data-theme="dark">/);
  assert.ok(useThemeJs.includes("getPropertyValue('--surface')"), 'theme-color follows the page background token');
  assert.ok(!useThemeJs.includes('--color-background'), 'no retired alias');
  assert.match(readFileSync(resolve('src/shared/theme/tokens.css'), 'utf8'), /--ref-night:\s*#0F0F1A;/i);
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
