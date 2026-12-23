import test from 'node:test';
import assert from 'node:assert/strict';
import { pull, PULLS as ks } from '../src/scripts/ribbon.ts';

const line = () => Array.from({ length: 24 }, () => ({ x: 0, y: 0, vx: 0, vy: 0 }));

test('the ribbon trails behind the pointer', () => {
  for (const k of ks) {
    const l = line();
    for (let i = 1; i <= 10; i++) pull(l, i * 20, 0, k);
    assert.equal(l[0].x, 200);
    assert.ok(l[4].x < l[0].x && l[12].x < l[4].x);
  }
});

test('the ribbon gathers at the pointer when it rests', () => {
  for (const k of ks) {
    const l = line();
    for (let i = 0; i < 300; i++) pull(l, 400, 300, k);
    assert.ok(l.every((n) => Math.hypot(n.x - 400, n.y - 300) < 0.5));
  }
});

test('a fast flick does not throw the ribbon off the page', () => {
  for (const k of ks) {
    const l = line();
    let far = 0;
    for (let i = 0; i < 300; i++) { pull(l, i < 120 && i % 12 < 6 ? 1400 : 0, 0, k); far = Math.max(far, ...l.map((n) => Math.abs(n.x))); }
    assert.ok(far < 2800, `reached ${far}`);
  }
});
