import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  clampMonologueSpeed,
  computeBeatTiming,
  DEFAULT_MONOLOGUE_SPEED,
  formatSpeedLabel,
  getActiveWordIndex,
  MAX_MONOLOGUE_SPEED,
  MIN_MONOLOGUE_SPEED,
} from '../src/utils/monologueTiming.ts';

describe('monologueTiming speed slider & subtitle reader math', () => {
  it('clamps out-of-range and non-finite speeds cleanly to [0.5, 2.0]', () => {
    assert.equal(clampMonologueSpeed(0.1), MIN_MONOLOGUE_SPEED);
    assert.equal(clampMonologueSpeed(5.5), MAX_MONOLOGUE_SPEED);
    assert.equal(clampMonologueSpeed(Number.NaN), DEFAULT_MONOLOGUE_SPEED);
    assert.equal(clampMonologueSpeed(1.26), 1.3);
    assert.equal(formatSpeedLabel(1), '1.0x');
    assert.equal(formatSpeedLabel(0.5), '0.5x');
    assert.equal(formatSpeedLabel(2.0), '2.0x');
  });

  it('scales beat duration inversely with speed (0.5x is ~2x slower than 1.0x; 2.0x is ~2x faster)', () => {
    const slow = computeBeatTiming(12, 2600, 0.5);
    const normal = computeBeatTiming(12, 2600, 1.0);
    const fast = computeBeatTiming(12, 2600, 2.0);

    assert.ok(slow.totalBeatMs > normal.totalBeatMs * 1.8, '0.5x should be roughly 2x slower');
    assert.ok(fast.totalBeatMs < normal.totalBeatMs * 0.6, '2.0x should be roughly 2x faster');
    assert.ok(normal.wordSweepMs < normal.totalBeatMs, 'Word sweep must leave hold time before advancing');
  });

  it('advances active word index monotonically across the subtitle reader sweep', () => {
    const timing = computeBeatTiming(10, 2600, 1.0);
    assert.equal(getActiveWordIndex(0, 10, timing), 0);
    assert.equal(getActiveWordIndex(timing.wordSweepMs * 0.5, 10, timing), 5);
    assert.equal(getActiveWordIndex(timing.wordSweepMs, 10, timing), 9);
    assert.equal(getActiveWordIndex(timing.totalBeatMs, 10, timing), 9);
  });
});
