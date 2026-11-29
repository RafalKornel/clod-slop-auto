import { valueAtLevel } from './level-values'
import { POINTS_PER_UNIT } from './tuning'
import type { GameTuning } from './tuning'
import { hasAutoAttack } from './whip-moves'

/** What the whip does at a given upgrade level. */
export type WhipStats = {
  /** How far the whip reaches, in world units. */
  readonly range: number
  /** Full width of the sweep arc, in radians. */
  readonly arcWidth: number
  /** Seconds a swing lasts. The auto attack lashes slower (see `auto.swingSecondsMultiplier`). */
  readonly swingSeconds: number
  /** Added to the tier's motivation refill on each Clod hit. */
  readonly refillBonus: number
  /** Health a hit takes off an enemy, in points: the whip's motivation refill, as points. */
  readonly enemyDamage: number
  /** Multiplier on the push a hit gives an enemy (1 at the starting whip). */
  readonly pushScale: number
}

/**
 * Stats at `level` (0 is the starting whip). Levels above the maximum count as the maximum.
 * The whip's damage to an enemy equals its refill on a Clod, so it is based on the free
 * tier's refill: the whip is the player's, not the Clod's tier.
 */
export function whipStats(tuning: GameTuning, level: number): WhipStats {
  const whip = tuning.whip
  const steps = Math.min(Math.max(level, 0), whip.upgrade.maxLevel)
  const refillBonus = steps * whip.upgrade.refillStep
  const refill = tuning.tiers.free.refillPerHit + refillBonus
  const rangeBonus = valueAtLevel(whip.upgrade.rangeBonusByLevel, steps + 1)
  const speedLoss = valueAtLevel(whip.upgrade.swingSpeedLossByLevel, steps + 1)
  const autoSlowdown = hasAutoAttack(level, whip) ? whip.auto.swingSecondsMultiplier : 1
  return {
    range: (whip.range + steps * whip.upgrade.rangeStep) * (1 + rangeBonus),
    arcWidth: whip.arcWidth + steps * whip.upgrade.arcStep,
    swingSeconds: ((whip.swingSeconds - steps * whip.upgrade.swingSecondsStep) / (1 - speedLoss)) * autoSlowdown,
    refillBonus,
    enemyDamage: Math.round(refill * POINTS_PER_UNIT),
    pushScale: 1 + steps * whip.upgrade.pushStep,
  }
}
