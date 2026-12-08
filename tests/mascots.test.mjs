import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (path) => readFileSync(resolve(path), 'utf8');
const dash = read('src/shared/mascots/Dash.jsx');
const aero = read('src/shared/mascots/Aero.jsx');
const parts = read('src/shared/mascots/parts.jsx');
const css = read('src/shared/mascots/mascots.css');

test('v2 mascots replace the v1 components', () => {
  assert.equal(existsSync(resolve('src/components/mascots')), false, 'v1 mascots are retired');
  assert.match(read('src/modules/home/presentation/opening/OpeningExperience.jsx'), /from '\.\.\/\.\.\/\.\.\/\.\.\/shared\/mascots\/index\.js'/);
});

test('both mascots share the expression set and API', () => {
  assert.match(parts, /MASCOT_EXPRESSIONS = Object\.freeze\(\['idle', 'happy', 'thinking', 'pointing'\]\)/);
  for (const src of [dash, aero]) {
    assert.match(src, /export default function \w+\(\{ expression = 'idle', pose, size = 160, label, animated = true, className \}\)/);
    assert.match(src, /normalizeExpression\(expression\)/);
    assert.match(src, /<BlinkEyes /, 'every open-eyed face has a blink frame');
  }
});

test('mascots are flat, theme-aware and decorative by default', () => {
  for (const src of [dash, aero, parts]) {
    assert.doesNotMatch(src, /#[0-9a-fA-F]{3,8}\b/, 'colors come from tokens');
    assert.doesNotMatch(src, /Gradient|filter=/, 'flat fills only');
  }
  assert.match(parts, /LINE = 'var\(--mascot-line\)'/);
  assert.match(read('src/shared/theme/tokens.css'), /--mascot-line:\s*var\(--outline\);/);
  assert.match(parts, /'aria-hidden': 'true'/);
  assert.match(parts, /role: 'img', 'aria-label': label/);
});

test('mascot motion is transform/opacity only, pauses off-screen and respects reduced motion', () => {
  assert.match(parts, /IntersectionObserver/);
  assert.match(parts, /data-animated=\{animated && onScreen/);
  const keyframes = [...css.matchAll(/@keyframes[^{]+\{([^@]+?)\}\s*\}/g)].map((m) => m[1]).join(' ');
  for (const [, prop] of keyframes.matchAll(/([a-z-]+):/g)) assert.ok(['transform', 'opacity'].includes(prop), `keyframes animate ${prop}`);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*animation: none/);
});
