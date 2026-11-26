export type AccumulatorConfig = {
  /** Fixed simulation step length in seconds. Must be greater than 0. */
  readonly stepSeconds: number
  /** Longest real frame time accepted, in seconds. Longer frames are clamped (spiral-of-death guard). */
  readonly maxFrameSeconds: number
}

export type AdvanceResult = {
  /** Whole fixed steps to simulate for this frame. */
  readonly steps: number
  /** Leftover time as a fraction of a step, 0 (inclusive) to 1 (exclusive). Used to interpolate rendering. */
  readonly alpha: number
}

export type Accumulator = {
  /** Adds real elapsed time and returns the steps to run. Negative or non-finite time counts as 0. */
  readonly advance: (frameSeconds: number) => AdvanceResult
  /** Drops leftover time, for example after a pause. */
  readonly reset: () => void
}

export function createAccumulator(config: AccumulatorConfig): Accumulator {
  const { stepSeconds, maxFrameSeconds } = config
  if (!(stepSeconds > 0) || !Number.isFinite(stepSeconds)) {
    throw new RangeError('stepSeconds must be a positive finite number')
  }
  if (!(maxFrameSeconds >= stepSeconds) || !Number.isFinite(maxFrameSeconds)) {
    throw new RangeError('maxFrameSeconds must be finite and at least stepSeconds')
  }

  let pending = 0

  return {
    advance(frameSeconds) {
      const frame = Number.isFinite(frameSeconds)
        ? Math.min(Math.max(frameSeconds, 0), maxFrameSeconds)
        : 0
      pending += frame
      // Small epsilon so 3 * (1/60) of accumulated time is not lost to float error.
      const steps = Math.floor(pending / stepSeconds + 1e-9)
      pending = Math.max(pending - steps * stepSeconds, 0)
      return { steps, alpha: Math.min(pending / stepSeconds, 1 - Number.EPSILON) }
    },
    reset() {
      pending = 0
    },
  }
}
