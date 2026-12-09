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
