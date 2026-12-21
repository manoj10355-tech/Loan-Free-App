import test from 'node:test';
import assert from 'node:assert/strict';
import {
  easeOutCubic,
  getMilestoneFeedback,
  getNewlyReachedMilestone,
  getSlideDirection,
  interpolateNumber,
} from './animationHelpers.ts';

test('easeOutCubic clamps bounds and decelerates smoothly', () => {
  assert.equal(easeOutCubic(-0.5), 0);
  assert.equal(easeOutCubic(0), 0);
  assert.equal(easeOutCubic(1), 1);
  assert.equal(easeOutCubic(1.5), 1);
  assert.ok(easeOutCubic(0.5) > 0.5, 'midpoint should be ahead of linear');
});

test('interpolateNumber rounds integer and decimal financial values accurately', () => {
  assert.equal(interpolateNumber(0, 10000, 0), 0);
  assert.equal(interpolateNumber(0, 10000, 1), 10000);
  assert.equal(interpolateNumber(0, 10000, 0.5), 8750);
  assert.equal(interpolateNumber(0, 34.4, 1, 1), 34.4);
  assert.equal(interpolateNumber(NaN, 500, 0.5), 500);
});

test('getSlideDirection picks right forward, left backward, and none when unchanged', () => {
  assert.equal(getSlideDirection(0, 2), 'right');
  assert.equal(getSlideDirection(3, 1), 'left');
  assert.equal(getSlideDirection(1, 1), 'none');
  assert.equal(getSlideDirection(-1, 0), 'none');
});

test('getNewlyReachedMilestone returns highest newly crossed threshold only on increase', () => {
  assert.equal(getNewlyReachedMilestone(10, 24.9), null);
  assert.equal(getNewlyReachedMilestone(10, 25), 25);
  assert.equal(getNewlyReachedMilestone(20, 80), 75);
  assert.equal(getNewlyReachedMilestone(80, 100), 100);
  assert.equal(getNewlyReachedMilestone(100, 100), null);
  assert.equal(getNewlyReachedMilestone(60, 40), null);
  assert.match(getMilestoneFeedback(100), /100%/);
});
