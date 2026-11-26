import type { GameTuning } from './tuning'

/** What the whip does at a given upgrade level. */
export type WhipStats = {
  /** How far the whip reaches, in world units. */
  readonly range: number
  /** Added to the tier's motivation refill on each Clod hit. */
  readonly refillBonus: number
  /** Health a hit takes off an enemy. */
  readonly enemyDamage: number
}

/** Stats at `level` (0 is the starting whip). Levels above the maximum count as the maximum. */
export function whipStats(tuning: GameTuning['whip'], level: number): WhipStats {
  const steps = Math.min(Math.max(level, 0), tuning.upgrade.maxLevel)
  return {
    range: tuning.range + steps * tuning.upgrade.rangeStep,
    refillBonus: steps * tuning.upgrade.refillStep,
    enemyDamage: tuning.enemyDamage + steps * tuning.upgrade.damageStep,
  }
}
