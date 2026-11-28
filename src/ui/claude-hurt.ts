import type { ClodId, Enemy } from '../core'

/** Seconds between an enemy's hits on the Clod it spams. */
export type HitInterval = (enemy: Enemy) => number

/**
 * The red over an attacked Claude's icon: a steady `steady` opacity, rising to `peak` over
 * `riseSeconds` after each hit and settling back over `fallSeconds`.
 */
export const HURT_LOOK = {
  steady: 0.25,
  peak: 0.7,
  riseSeconds: 0.08,
  fallSeconds: 0.4,
} as const

/** Eases a share from 0 to 1 in and out; values outside that range are held at the ends. */
function smoothstep(share: number): number {
  const held = Math.min(1, Math.max(0, share))
  return held * held * (3 - 2 * held)
}

/** How much of a hit's flash shows `seconds` after it, from 0 to 1. */
function flash(seconds: number): number {
  const { riseSeconds, fallSeconds } = HURT_LOOK
  if (seconds < riseSeconds) return smoothstep(seconds / riseSeconds)
  return 1 - smoothstep((seconds - riseSeconds) / fallSeconds)
}

/**
 * Opacity of the red over a Claude's icon: 0 while no enemy spams it. The time since an enemy's
 * last hit is read from the time left until its next one, so an enemy that has not hit yet (none
 * left) shows only the steady red. With several enemies, the strongest counts.
 */
export function hurtStrength(
  clodId: ClodId,
  enemies: readonly Enemy[],
  hitInterval: HitInterval,
): number {
  let strength = 0
  for (const enemy of enemies) {
    const { activity } = enemy
    if (activity.kind !== 'spamming' || activity.clodId !== clodId) continue
    const interval = hitInterval(enemy)
    const sinceHit = activity.secondsUntilHit > 0 ? interval - activity.secondsUntilHit : interval
    const { steady, peak } = HURT_LOOK
    strength = Math.max(strength, steady + (peak - steady) * flash(sinceHit))
  }
  return strength
}
