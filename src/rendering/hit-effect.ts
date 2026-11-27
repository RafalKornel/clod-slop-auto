import type { ClodId, EnemyId, Vec2 } from '../core'
import { LOOK } from './palette'

/** What an enemy's hit is aimed at: a Clod it spams, or the player it pushed back. */
export type HitTarget = { readonly kind: 'clod'; readonly clodId: ClodId } | { readonly kind: 'player' }

/** A short visual reaction to one enemy hit. Positions are world units. */
export type HitEffect = {
  readonly enemyId: EnemyId
  readonly target: HitTarget
  /** Unit vector from the enemy towards its target. Zero when it cannot be worked out. */
  readonly direction: Vec2
  /** Simulation clock seconds when the hit happened. */
  readonly startedAt: number
}

const NO_OFFSET: Vec2 = { x: 0, y: 0 }

/** Share of the effect that has passed (0 at the hit, 1 at the end), or null when the effect is not running at `time`. */
function progressOf(effect: HitEffect, time: number): number | null {
  const age = time - effect.startedAt
  if (age < 0 || age >= LOOK.hitEffectSeconds) return null
  return age / LOOK.hitEffectSeconds
}

/** Progress of the most recently started running effect that matches, or null if none is running. */
function latestProgress(
  effects: readonly HitEffect[],
  matches: (effect: HitEffect) => boolean,
  time: number,
): { readonly effect: HitEffect; readonly progress: number } | null {
  let latest: { readonly effect: HitEffect; readonly progress: number } | null = null
  for (const effect of effects) {
    if (!matches(effect)) continue
    const progress = progressOf(effect, time)
    if (progress === null) continue
    if (latest === null || effect.startedAt > latest.effect.startedAt) latest = { effect, progress }
  }
  return latest
}

function clodHitProgress(effects: readonly HitEffect[], clodId: ClodId, time: number): number | null {
  const hit = latestProgress(
    effects,
    (effect) => effect.target.kind === 'clod' && effect.target.clodId === clodId,
    time,
  )
  return hit === null ? null : hit.progress
}

/**
 * How far an enemy has lunged at `time`: out along the direction of its latest hit
 * to a peak of `hitLungeDistance`, then back to 0 (a sine arch). Zero outside the
 * effect, or when the direction is zero.
 */
export function lungeOffset(effects: readonly HitEffect[], enemyId: EnemyId, time: number): Vec2 {
  const hit = latestProgress(effects, (effect) => effect.enemyId === enemyId, time)
  if (hit === null) return NO_OFFSET
  const amount = LOOK.hitLungeDistance * Math.sin(Math.PI * hit.progress)
  return { x: hit.effect.direction.x * amount, y: hit.effect.direction.y * amount }
}

/**
 * Sideways shake of a Clod hit at `time`: a horizontal oscillation of `hitShakeDistance`
 * that decays to 0 over the effect. Zero when no effect is running on it.
 */
export function shakeOffset(effects: readonly HitEffect[], clodId: ClodId, time: number): Vec2 {
  const progress = clodHitProgress(effects, clodId, time)
  if (progress === null) return NO_OFFSET
  const swing = Math.sin(2 * Math.PI * LOOK.hitShakeCycles * progress)
  return { x: LOOK.hitShakeDistance * swing * (1 - progress), y: 0 }
}

/** Opacity of the red flash over a Clod hit at `time`: `hitFlashAlpha` at the hit, fading to 0. */
export function flashAlpha(effects: readonly HitEffect[], clodId: ClodId, time: number): number {
  const progress = clodHitProgress(effects, clodId, time)
  if (progress === null) return 0
  return LOOK.hitFlashAlpha * (1 - progress)
}
