// npm test. The lantern on the pointer (src/scripts/lantern.ts) must swing on its string and then hang straight down.
import test from 'node:test';
import assert from 'node:assert/strict';
import { swing } from '../src/scripts/lantern.ts';

test('the lantern trails a moving pointer, keeps its string length and comes to rest below it', () => {
  let w = [0, 76, 0, 76];
  for (let i = 1; i <= 24; i++) {
    w = swing(w, i * 10, 0);
    assert.ok(Math.abs(Math.hypot(w[0] - i * 10, w[1]) - 76) < 1e-9);
  }
  assert.ok(w[0] < 240 - 10, 'trails behind');
  let ahead = 0;
  for (let i = 0; i < 1200; i++) { w = swing(w, 240, 0); ahead = Math.max(ahead, w[0] - 240); }
  assert.ok(ahead > 5, 'swings past the pointer');
  assert.ok(Math.hypot(w[0] - 240, w[1] - 76) < 0.5, 'hangs straight down');
});

test('a fast flick never turns the lantern upside down', () => {
  let w = [0, 76, 0, 76];
  for (let i = 1; i <= 200; i++) {
    const x = i < 8 ? i * 160 : 0; // thrown right, then yanked back
    w = swing(w, x, 0);
    assert.ok(w[1] > 76 * 0.4, 'hangs below the pointer');
  }
});
