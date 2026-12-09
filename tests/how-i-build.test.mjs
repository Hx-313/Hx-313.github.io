import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { HOW_I_BUILD_TEXT } from '../src/core/constants/how-i-build/howIBuildText.js';

const dir = 'src/modules/home/presentation/how-i-build';
const read = (p) => readFileSync(resolve(p), 'utf8');

test('HOW_I_BUILD_TEXT lists twenty tools with a kind and a brand mark each', () => {
  assert.equal(HOW_I_BUILD_TEXT.chapter.index, '06');
  assert.equal(HOW_I_BUILD_TEXT.tools.length, 20);
  assert.equal(new Set(HOW_I_BUILD_TEXT.tools.map((t) => t.id)).size, 20);
  for (const tool of HOW_I_BUILD_TEXT.tools) {
    assert.ok(tool.name && tool.kind && tool.icon, `${tool.id} is complete`);
    assert.ok(Object.isFrozen(tool));
  }
  assert.ok(HOW_I_BUILD_TEXT.headline && HOW_I_BUILD_TEXT.paragraph && HOW_I_BUILD_TEXT.note);
});

test('every tool sits in exactly one of the four layers', () => {
  const layers = HOW_I_BUILD_TEXT.layers;
  assert.deepEqual(layers.map((l) => l.index), ['L1', 'L2', 'L3', 'L4']);
  const placed = layers.flatMap((l) => l.tools);
  assert.equal(placed.length, HOW_I_BUILD_TEXT.tools.length, 'no tool twice');
  assert.deepEqual(new Set(placed), new Set(HOW_I_BUILD_TEXT.tools.map((t) => t.id)), 'no tool left out');
  for (const layer of layers) {
    assert.ok(layer.name && layer.role, layer.id + ' has a name and a role');
    assert.match(layer.tone, /^(lime|sky|peach|periwinkle)$/);
  }
});

test('HowIBuild renders the copy and the layered stack from constants', () => {
  const jsx = read(dir + '/HowIBuild.jsx');

  assert.match(jsx, /<section id="how-i-build" className="build" aria-labelledby="how-i-build-heading" data-section="how-i-build">/);
  assert.match(jsx, /<ChapterHeader index=\{HOW_I_BUILD_TEXT\.chapter\.index\}/);
  assert.match(jsx, /<h2 id="how-i-build-heading" className="build-title">\{HOW_I_BUILD_TEXT\.headline\}<\/h2>/);
  assert.match(jsx, /<p className="build-note">\{HOW_I_BUILD_TEXT\.note\}<\/p>/);
  assert.match(jsx, /<ol className="build-stack" aria-label=\{HOW_I_BUILD_TEXT\.aria\.stack\}>/);
  assert.match(jsx, /<Card key=\{layer\.id\} as="li" variant="outlined" className="build-layer">/);
  assert.match(jsx, /<h3 className="build-layer__name">\{layer\.name\}<\/h3>/);
  assert.match(jsx, /<ToolIcon name=\{tool\.icon\} \/>/);
  assert.ok(!/useState|useEffect|IntersectionObserver|<button|aria-pressed|sparkle/.test(jsx), 'static, no reveal state');
  assert.ok(!/>[A-Z][a-z]+ [a-z]+</.test(jsx), 'no literal copy');
});

test('ToolIcons maps every tool to a real brand mark', () => {
  const icons = read(`${dir}/ToolIcons.jsx`);

  const sprite = read('public/assets/tool-icons.svg');
  const generator = read('scripts/tool-icons.mjs');
  const drawn = (id) => sprite.includes(`<symbol id="${id}" viewBox=`);

  // The marks live in one sprite file, so their path data is not in the home page's JavaScript.
  assert.ok(!/react-icons/.test(icons.replace(/\/\/.*$/gm, '')), 'no icon library in the home bundle');
  assert.match(icons, /assetPath\('\/assets\/tool-icons\.svg'\)/);
  assert.ok(icons.includes('<use href={`${SPRITE}#${id}`} />'), 'each mark references its sprite symbol');
  assert.match(icons, /function PostmanInsomniaLogo/);
  assert.match(generator, /from 'react-icons\/si'/, 'the sprite is generated from real brand marks');
  for (const id of ['postman', 'insomnia', 'firebase', 'slack']) assert.ok(drawn(id), `${id} is in the sprite`);
  for (const tool of HOW_I_BUILD_TEXT.tools) assert.ok(drawn(tool.icon), `${tool.icon} is drawn in the sprite`);
  for (const tool of HOW_I_BUILD_TEXT.tools) {
    const token = tool.icon.includes('-') ? `['"]${tool.icon}['"]\\s*:` : `\\b${tool.icon}:`;
    assert.match(icons, new RegExp(token), `${tool.icon} has a brand icon mapping`);
  }
});

test('how-i-build.css is tokens and the spacing scale, with pastel layer tabs and theme-safe monochrome marks', () => {
  const css = read(`${dir}/how-i-build.css`);

  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(css), 'no hex colors');
  assert.ok(!/var\(--(ref|color|ithx)-/.test(css), 'roles only');
  assert.ok(!/\b\d*\.?\d+rem\b/.test(css.replace(/font-size:[^;]+;/g, '').replace(/scroll-margin-top:[^;]+;/g, '')), 'spacing from the --space scale');
  assert.match(css, /\.build-layer__tools\s*\{[\s\S]*?repeat\(auto-fill, minmax\(min\(180px, 100%\), 1fr\)\)/);
  assert.match(css, /\.build-layer__head\s*\{[\s\S]*?background: var\(--layer-bg\)/, 'each layer has a pastel tab');
  assert.match(css, /\.build-note\s*\{[\s\S]*?font-family: var\(--font-hand\)/);
  assert.match(css, /\.tool-icon--vercel,\s*\.tool-icon--github,\s*\.tool-icon--github-actions\s*\{\s*color: var\(--on-surface\)/, 'black marks follow the theme');
  assert.match(css, /\.tool-sub-icon--postman\s*\{/);
  assert.match(css, /\.tool-sub-icon--insomnia\s*\{/);
  assert.ok(!/@keyframes|box-shadow/.test(css), 'no local motion or shadows; the Card carries the outline');
});
