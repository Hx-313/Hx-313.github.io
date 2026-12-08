import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

test('AeroMascot supports rich bubble payload, action chips, and bottom/top orientation', () => {
  const content = readFileSync(resolve('src/components/mascots/AeroMascot.jsx'), 'utf-8');

  assert.ok(content.includes('bubbleChips'), 'AeroMascot processes interactive quick-action chips');
  assert.ok(content.includes('bubble--bottom'), 'AeroMascot supports bottom-flipped speech bubble');
  assert.ok(content.includes('bubble-audio-wave'), 'AeroMascot includes animated audio wave indicator');
  assert.ok(content.includes('bubble-close-btn'), 'AeroMascot includes message dismiss button');
  assert.ok(content.includes('renderBubbleText'), 'AeroMascot supports rich text bold highlights');
  assert.doesNotMatch(content, /translate\(\$\{x\}px, \$\{y\}px\)/, 'AeroMascot uses valid SVG transform coordinates');
});

test('DashMascot supports rich bubble payload, action chips, and bottom/top orientation', () => {
  const content = readFileSync(resolve('src/components/mascots/DashMascot.jsx'), 'utf-8');

  assert.ok(content.includes('bubbleChips'), 'DashMascot processes interactive quick-action chips');
  assert.ok(content.includes('bubble--bottom'), 'DashMascot supports bottom-flipped speech bubble');
  assert.ok(content.includes('bubble-audio-wave'), 'DashMascot includes animated audio wave indicator');
  assert.ok(content.includes('bubble-close-btn'), 'DashMascot includes message dismiss button');
  assert.ok(content.includes('renderBubbleText'), 'DashMascot supports rich text bold highlights');
  assert.doesNotMatch(content, /translate\(\$\{x\}px, \$\{y\}px\)/, 'DashMascot uses valid SVG transform coordinates');
});

