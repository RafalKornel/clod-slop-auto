import { FULL_SPEED_PULSE_SECONDS } from '../core'

/** Where the pulse of the TV's progress bar is, and the time it was there. */
export type TvPulse = {
  readonly timeSeconds: number
  /** Part of one crossing done, 0 to 1. */
  readonly phase: number
}

/**
 * The pulse moved on to `timeSeconds` at `speed` (0..1 of full speed). It advances from where it
 * was, so a drifting rate never makes it jump. `previous` is null on the first frame.
 */
export function advanceTvPulse(previous: TvPulse | null, timeSeconds: number, speed: number): TvPulse {
  if (previous === null) return { timeSeconds, phase: 0 }
  const passed = Math.max(0, timeSeconds - previous.timeSeconds)
  const phase = (previous.phase + (passed * speed) / FULL_SPEED_PULSE_SECONDS) % 1
  return { timeSeconds, phase }
}
