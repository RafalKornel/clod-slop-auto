import { clamp } from './clamp'

/**
 * How far a whip sweep's leading edge has travelled across its arc, from 0
 * (start) to 1 (end), for a swing at `progress` (0..1, clamped). Fast start,
 * slow finish. Shared by the game (which hits targets as the edge passes them)
 * and rendering (which draws the edge), so the two always agree.
 */
export function sweepFraction(progress: number): number {
  const t = clamp(progress, 0, 1)
  return 1 - (1 - t) * (1 - t)
}
