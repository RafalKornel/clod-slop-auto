import { ANIMATIONS } from '../assets'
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

/**
 * Seconds a hit Clod reacts (whipped animation, shake and red flash): one play of the whipped
 * animation, so `ANIMATION_DATA` is the only place the duration is set.
 */
export const CLOD_HIT_SECONDS = ANIMATIONS['clod-whipped'].frames.length / ANIMATIONS['clod-whipped'].fps

/** Seconds an effect is needed for: the Clod's reaction, or the enemy's shorter lunge. */
export function hitEffectLifetime(effect: HitEffect): number {
  return effect.target.kind === 'clod' ? Math.max(CLOD_HIT_SECONDS, LOOK.hitEffectSeconds) : LOOK.hitEffectSeconds
}

/** The most recently started matching effect that is less than `duration` seconds old at `time`, with its age, or null. */
function latestRunning(
  effects: readonly HitEffect[],
  matches: (effect: HitEffect) => boolean,
  time: number,
  duration: number,
): { readonly effect: HitEffect; readonly age: number } | null {
  let latest: { readonly effect: HitEffect; readonly age: number } | null = null
  for (const effect of effects) {
    if (!matches(effect)) continue
    const age = time - effect.startedAt
    if (age < 0 || age >= duration) continue
    if (latest === null || age < latest.age) latest = { effect, age }
  }
  return latest
}

/** Seconds since the latest enemy hit still showing on a Clod at `time`, or null if none is. */
export function clodHitAge(effects: readonly HitEffect[], clodId: ClodId, time: number): number | null {
  const hit = latestRunning(
    effects,
    (effect) => effect.target.kind === 'clod' && effect.target.clodId === clodId,
    time,
    CLOD_HIT_SECONDS,
  )
  return hit === null ? null : hit.age
}

/**
 * How far an enemy has lunged at `time`: out along the direction of its latest hit
 * to a peak of `hitLungeDistance`, then back to 0 (a sine arch). Zero outside the
 * effect, or when the direction is zero.
 */
export function lungeOffset(effects: readonly HitEffect[], enemyId: EnemyId, time: number): Vec2 {
  const hit = latestRunning(effects, (effect) => effect.enemyId === enemyId, time, LOOK.hitEffectSeconds)
  if (hit === null) return NO_OFFSET
  const amount = LOOK.hitLungeDistance * Math.sin((Math.PI * hit.age) / LOOK.hitEffectSeconds)
  return { x: hit.effect.direction.x * amount, y: hit.effect.direction.y * amount }
}

/**
 * Sideways shake of a Clod hit at `time`: a horizontal oscillation of `hitShakeDistance`
 * that decays to 0 over the reaction. Zero when no hit is showing on it.
 */
export function shakeOffset(effects: readonly HitEffect[], clodId: ClodId, time: number): Vec2 {
  const age = clodHitAge(effects, clodId, time)
  if (age === null) return NO_OFFSET
  const progress = age / CLOD_HIT_SECONDS
  const swing = Math.sin(2 * Math.PI * LOOK.hitShakeCycles * progress)
  return { x: LOOK.hitShakeDistance * swing * (1 - progress), y: 0 }
}

/** Opacity of the red flash over a Clod hit at `time`: `hitFlashAlpha` at the hit, fading to 0. */
export function flashAlpha(effects: readonly HitEffect[], clodId: ClodId, time: number): number {
  const age = clodHitAge(effects, clodId, time)
  if (age === null) return 0
  return LOOK.hitFlashAlpha * (1 - age / CLOD_HIT_SECONDS)
}
