import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (path) => readFileSync(resolve(path), 'utf8');
const dash = read('src/shared/mascots/Dash.jsx');
const aero = read('src/shared/mascots/Aero.jsx');
const parts = read('src/shared/mascots/parts.jsx');
const css = read('src/shared/mascots/mascots.css');
const tokens = read('src/shared/theme/tokens.css');

test('v2 mascots replace the v1 components but keep the v1 art', () => {
  assert.equal(existsSync(resolve('src/components/mascots')), false, 'v1 files are retired');
  assert.match(read('src/modules/home/presentation/opening/OpeningExperience.jsx'), /from '\.\.\/\.\.\/\.\.\/\.\.\/shared\/mascots\/index\.js'/);
  // Signature v1 parts, by the owner's decision ("old design with some improvements").
  for (const marker of ['Jet thruster trails', 'Cyber antennae', 'Rear wing fins', 'HX313']) assert.ok(dash.includes(marker), `Dash keeps: ${marker}`);
  for (const marker of ['Floating halo', 'Ear pods', 'Titanium sphere', 'Hx313']) assert.ok(aero.includes(marker), `Aero keeps: ${marker}`);
  assert.match(parts, /viewBox="0 0 320 380"/, 'v1 coordinate space');
});

test('each mascot keeps only the expressions in use, with the shared names aliased', () => {
  assert.match(parts, /MASCOT_EXPRESSIONS = Object\.freeze\(\['idle', 'happy', 'thinking', 'pointing'\]\)/);
  assert.match(dash, /DASH_EXPRESSIONS = Object\.freeze\(\['idle', 'happy', 'focused', 'executing', 'pointing'\]\)/);
  assert.match(dash, /thinking: 'focused'/);
  assert.match(aero, /AERO_EXPRESSIONS = Object\.freeze\(\['idle', 'happy', 'thinking', 'analyzing', 'pointing'\]\)/);
  for (const src of [dash, aero]) {
    assert.match(src, /export default function \w+\(\{ expression = 'idle', pose, size = 160, label, animated = true, className \}\)/);
    assert.match(src, /<BlinkEyes /, 'open-eyed faces have a blink frame');
    assert.match(src, /data-opening-arm="(dash|aero)"/, 'the intro can still find the presenting arm');
  }
});

test('mascots use tokens only, one glow filter each, and read in both themes', () => {
  for (const src of [dash, aero, parts]) {
    assert.doesNotMatch(src, /#[0-9a-fA-F]{3,8}\b/, 'colors come from tokens');
    assert.doesNotMatch(src, /var\(--(ithx|color)-/, 'no legacy aliases');
  }
  assert.equal((parts.match(/<filter /g) || []).length, 1, 'a single shared glow filter');
  assert.doesNotMatch(dash + aero, /<filter /, 'mascots do not define extra filters');
  assert.match(parts, /useId\(\)/, 'gradient and filter ids are unique per instance');
  assert.match(tokens, /--mascot-accent:\s*var\(--ref-mint-deep\);/, 'light theme accent is readable on paper');
  const dark = tokens.slice(tokens.indexOf(":root[data-theme='dark'] {"));
  assert.match(dark, /--mascot-accent:\s*var\(--ref-cream\);/, 'dark theme keeps the v1 cream glow');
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
