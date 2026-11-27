import { TIER_ORDER, clamp } from '../core'
import type { RandomSource, SubscriptionTier } from '../core'
import type { CriticalChance, CriticalMod } from './tuning'

/** A mod with no effect, for a rule that has no level or tier to scale by (such as troll drain). */
export const NO_MOD: CriticalMod = { chancePerStep: 0, multiplierPerStep: 0 }

/** The outcome of one roll. `multiplier` is 1 when the roll is not critical. */
export type CriticalRoll = {
  readonly critical: boolean
  readonly multiplier: number
}

/**
 * A base rule with its mod applied for `steps`: the chance is `base.chance * (1 + chancePerStep * steps)`,
 * capped at 1, and the multiplier is `base.multiplier * (1 + multiplierPerStep * steps)`.
 */
export function scaledCritical(
  base: CriticalChance,
  mod: CriticalMod,
  steps: number,
): CriticalChance {
  return {
    chance: Math.min(1, base.chance * (1 + mod.chancePerStep * steps)),
    multiplier: base.multiplier * (1 + mod.multiplierPerStep * steps),
  }
}

/**
 * Rolls a scaled rule once. It is critical when the draw is below the effective chance,
 * so a chance of 0 is never critical. Draws `random()` exactly once.
 */
export function rollCritical(
  base: CriticalChance,
  mod: CriticalMod,
  steps: number,
  random: RandomSource,
): CriticalRoll {
  const odds = scaledCritical(base, mod, steps)
  const critical = random() < odds.chance
  return { critical, multiplier: critical ? odds.multiplier : 1 }
}

/** Whip levels to scale by: the level, clamped to 0..`maxLevel`. */
export function whipLevelSteps(level: number, maxLevel: number): number {
  return clamp(level, 0, maxLevel)
}

/** Tier steps to scale by: 0 for free, 1 for pro, 2 for max, 3 for ultra. */
export function tierSteps(tier: SubscriptionTier): number {
  return TIER_ORDER.indexOf(tier)
}
