import { describe, expect, it } from 'vitest'
import { createBaselineTracker } from './baseline-tracker'
import { sizeScale } from './floater'
import type { FloaterBaselines } from './floater'
import { LOOK } from './palette'

const BASELINES: FloaterBaselines = {
  motivationGain: 20,
  motivationLoss: 10,
  tokens: 5,
  damage: 1,
  progress: 0.01,
}

describe('createBaselineTracker', () => {
  it('sizes the first value of each kind against its fixed baseline', () => {
    const tracker = createBaselineTracker(BASELINES)
    expect(tracker.scale('tokens', 25)).toBe(sizeScale(25, BASELINES.tokens))
    expect(tracker.scale('damage', 2)).toBe(sizeScale(2, BASELINES.damage))
    expect(tracker.scale('progress', 0.02)).toBe(sizeScale(0.02, BASELINES.progress))
  })

  it('keeps a separate average for each kind', () => {
    const tracker = createBaselineTracker(BASELINES)
    for (let i = 0; i < 50; i += 1) tracker.scale('tokens', 500)
    expect(tracker.scale('damage', 2)).toBe(sizeScale(2, BASELINES.damage))
  })

  it('sizes a value against the average from before it, then folds it in', () => {
    const tracker = createBaselineTracker(BASELINES)
    const weight = LOOK.floaterBaselineWeight
    const average = BASELINES.tokens + weight * (50 - BASELINES.tokens)
    expect(tracker.scale('tokens', 50)).toBe(sizeScale(50, BASELINES.tokens))
    expect(tracker.scale('tokens', 50)).toBe(sizeScale(50, average))
  })

  it('shrinks repeated large values back toward a regular size', () => {
    const tracker = createBaselineTracker(BASELINES)
    const first = tracker.scale('tokens', 50)
    let last = first
    for (let i = 0; i < 99; i += 1) last = tracker.scale('tokens', 50)
    expect(first).toBeGreaterThan(1)
    expect(last).toBeLessThan(first)
    expect(last).toBeCloseTo(1, 3)
  })

  it('never drops the baseline below the fixed value, however small the values', () => {
    const tracker = createBaselineTracker(BASELINES)
    for (let i = 0; i < 200; i += 1) tracker.scale('tokens', 0.001)
    expect(tracker.scale('tokens', BASELINES.tokens)).toBe(1)
  })

  it('does not move the average for values that are not positive or not finite', () => {
    const tracker = createBaselineTracker(BASELINES)
    expect(tracker.scale('tokens', 0)).toBe(LOOK.floaterScaleMin)
    expect(tracker.scale('tokens', -4)).toBe(LOOK.floaterScaleMin)
    expect(tracker.scale('tokens', Number.NaN)).toBe(LOOK.floaterScaleMin)
    // Infinity is clamped to the maximum size by `sizeScale`, but it does not move the average.
    expect(tracker.scale('tokens', Number.POSITIVE_INFINITY)).toBe(LOOK.floaterScaleMax)
    expect(tracker.scale('tokens', BASELINES.tokens)).toBe(1)
  })
})
