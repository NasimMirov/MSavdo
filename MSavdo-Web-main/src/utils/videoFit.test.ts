import test from 'node:test';
import assert from 'node:assert/strict';
import { formatVideoTime, videoFit, WIDE_ZOOM } from './videoFit.ts';

test('vertical videos fill a phone screen', () => {
  const fit = videoFit(720, 1280, 390, 844);
  assert.equal(fit.fills, true);
  assert.ok(fit.scale > 1 && fit.scale < 1.35);
});

test('an exact match needs no zoom', () => {
  assert.deepEqual(videoFit(390, 844, 390, 844), { scale: 1, fills: true });
});

test('wide and square videos are zoomed in, not cropped to the screen', () => {
  assert.deepEqual(videoFit(1280, 720, 390, 844), { scale: WIDE_ZOOM, fills: false });
  assert.deepEqual(videoFit(720, 720, 390, 844), { scale: WIDE_ZOOM, fills: false });
});

test('unknown sizes leave the video as it is', () => {
  assert.deepEqual(videoFit(0, 0, 390, 844), { scale: 1, fills: false });
});

test('time labels', () => {
  assert.equal(formatVideoTime(0), '0:00');
  assert.equal(formatVideoTime(65.7), '1:05');
  assert.equal(formatVideoTime(Number.NaN), '0:00');
});
