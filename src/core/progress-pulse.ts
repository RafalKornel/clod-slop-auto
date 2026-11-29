import { clamp } from './math/clamp'

/** The share of the stage per second at which the pulse runs at full speed: 2%/s. */
export const FULL_SPEED_SHARE_PER_SECOND = 0.02

/** Seconds one pulse takes to cross the progress bar at full speed. */
export const FULL_SPEED_PULSE_SECONDS = 0.6

/**
 * How fast the progress bar's pulse runs, as a part of full speed: 0 (stopped) when nothing
 * advances, rising in line with the rate to 1 at `FULL_SPEED_SHARE_PER_SECOND` and above. Both
 * progress bars use it: the one in the HUD and the one on the office TV.
 */
export function pulseSpeed(sharePerSecond: number): number {
  return clamp(sharePerSecond / FULL_SPEED_SHARE_PER_SECOND, 0, 1)
}
