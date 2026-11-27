import { LOOK } from './palette'
import { sizeScale } from './floater'
import type { FloaterBaselines } from './floater'

/** The kinds of floating number that have a baseline (the keys of `FloaterBaselines`). */
export type FloaterBaselineKey = keyof FloaterBaselines

/**
 * Sizes floating numbers against a rolling average of the values recently shown, so
 * numbers that grow over the game keep a steady size on screen. Each kind keeps its own
 * average, starting at its fixed baseline. The baseline used is never below the fixed one.
 */
export type BaselineTracker = {
  /**
   * Size multiplier for `value` of `key`, then folds `value` into the average. The size
   * uses the average from before this value. Values that are not positive or not finite
   * give the minimum size and leave the average unchanged.
   */
  readonly scale: (key: FloaterBaselineKey, value: number) => number
}

/**
 * Creates a tracker that starts every average at its fixed baseline, so early game sizes
 * match the fixed baselines. Each recorded value moves the average by `floaterBaselineWeight`
 * of the gap to it.
 */
export function createBaselineTracker(baselines: FloaterBaselines): BaselineTracker {
  const averages: Record<FloaterBaselineKey, number> = { ...baselines }
  return {
    scale(key, value) {
      const fixed = baselines[key]
      const baseline = Math.max(fixed, averages[key])
      const scale = sizeScale(value, baseline)
      if (value > 0 && Number.isFinite(value)) {
        averages[key] += LOOK.floaterBaselineWeight * (value - averages[key])
      }
      return scale
    },
  }
}
