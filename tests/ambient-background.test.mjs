import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (path) => readFileSync(resolve(path), 'utf8');
const component = read('src/shared/background/AmbientBackground.jsx');
const engine = read('src/shared/background/particleField.js');
const css = read('src/shared/background/ambient-background.css');

test('background is mounted once, by the layout', () => {
  assert.match(read('src/app/Layout.jsx'), /<AmbientBackground \/>/);
  assert.doesNotMatch(read('src/modules/home/presentation/HomePage.jsx'), /Background/);
});

test('particle field loads lazily and only within budget', () => {
  assert.match(component, /requestIdleCallback/);
  assert.match(component, /import\('\.\/particleField\.js'\)/, 'engine is code-split');
  assert.match(component, /prefers-reduced-motion: reduce/);
  assert.match(component, /saveData/);
  assert.match(component, /hardwareConcurrency \|\| 8\) <= 4/);
  assert.doesNotMatch(component, /from 'three'|from "three"/);
});

test('engine honours the frame and pixel budget', () => {
  assert.match(engine, /getContext\('webgl2'/);
  assert.match(engine, /IDLE_FRAME_MS = 1000 \/ 30/, 'idle loop capped at 30 fps');
  assert.match(engine, /Math\.min\(window\.devicePixelRatio \|\| 1, 1\.25\)/, 'DPR capped');
  assert.match(engine, /visibilitychange/, 'pauses in hidden tabs');
  assert.match(engine, /webglcontextlost/);
  assert.equal((engine.match(/drawArrays/g) || []).length, 1, 'one draw call');
  assert.doesNotMatch(engine, /getBoundingClientRect|offsetTop|scrollY/, 'no per-frame layout reads');
});

test('chapters drive formations in the locked section order', () => {
  const order = [...component.matchAll(/\['([.#][\w-]+)', \d\]/g)].map((m) => m[1]);
  assert.deepEqual(order, ['.hero', '#about', '#projects', '#services', '#domains', '#certifications', '#tools', '#contact']);
});

test('poster fallback uses tokens and hides the canvas for reduced motion', () => {
  assert.match(css, /position:\s*fixed/);
  assert.match(css, /var\(--surface\)/);
  assert.doesNotMatch(css, /#[0-9a-fA-F]{3,8}\b/);
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*display:\s*none/);
});

test('colour glows drift only inside the motion budget, on transform alone', () => {
  assert.equal((component.match(/ambient-background__glow ambient-background__glow--[abc]/g) || []).length, 3, 'three glow layers');
  assert.match(component, /dataset\.motion = 'on'/, 'component switches drift on after the budget check');
  assert.match(css, /\.ambient-background\[data-motion='on'\] \.ambient-background__glow \{[^}]*animation: ambient-drift/);
  const keyframes = css.slice(css.indexOf('@keyframes ambient-drift'), css.indexOf('/* Static dot field'));
  assert.doesNotMatch(keyframes, /\b(top|left|right|bottom|width|height|background|filter)\s*:/, 'drift animates transform only');
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*\.ambient-background__glow \{\s*animation: none/);
  assert.doesNotMatch(css, /grid/i, 'no grid lines on the background (owner decision 2026-12-09)');
});

test('particle palette and glow colours come from the ambient tokens of each theme', () => {
  const tokens = read('src/shared/theme/tokens.css');
  for (const name of ['glow-a', 'glow-b', 'glow-c', 'glow-strength', 'particle-a', 'particle-b', 'particle-c', 'particle-d', 'particle-alpha']) {
    assert.equal((tokens.match(new RegExp(`--ambient-${name}:`, 'g')) || []).length, 3, `--ambient-${name} set for light, dark and system-dark`);
  }
  assert.match(component, /--ambient-particle-\$\{name\}/);
  assert.match(component, /--ambient-particle-alpha/);
  assert.match(engine, /uniform vec3 uColorA, uColorB, uColorC, uColorD;/);
});

test('cursor response is for fine pointers only and reads no layout', () => {
  assert.match(engine, /\(hover: hover\) and \(pointer: fine\)/);
  assert.match(engine, /addEventListener\('pointermove', onPointer, \{ passive: true \}\)/);
  assert.match(engine, /removeEventListener\('pointermove', onPointer\)/);
  assert.match(engine, /uniform2f\(u\.uPointer, pointerX, pointerY\)/);
});

test('phone: formations are dimmed behind copy and the launcher never covers centred buttons', () => {
  assert.match(engine, /uniform1f\(u\.uFormDim, aspect > 1\.2 \? 1 : 0\.4\)/, 'portrait screens draw chapter formations fainter');
  assert.match(engine, /mix\(uFormDim, 1\.0, field\)/, 'the open field keeps full strength');
  const welcome = read('src/modules/welcome/presentation/welcome.css');
  const phone = welcome.slice(welcome.indexOf('@media (max-width: 767px)'));
  assert.match(phone, /\.welcome-launcher \{[^}]*width:\s*52px/, 'icon-only launcher on phones');
  assert.match(phone, /\.welcome-launcher__label \{[^}]*clip-path:\s*inset\(50%\)/, 'label hidden visually, still read out');
});
