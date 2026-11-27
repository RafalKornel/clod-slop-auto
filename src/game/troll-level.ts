import type { TrollLevel } from '../core'
import type { TrollWave } from './tuning'

/** Every troll level, lowest first. */
export const TROLL_LEVELS: readonly [TrollLevel, ...TrollLevel[]] = [1, 2, 3, 4]

/**
 * Picks a troll level from a 0..1 roll, by weight: each level owns a share of
 * the roll in proportion to its weight. Levels with weight 0 are never picked.
 * A roll of 1 or more picks the last level with weight. If no level has weight,
 * the result is level 1 (tuning always gives at least one).
 */
export function pickTrollLevel(roll: number, weights: Extract<TrollWave, { kind: 'random' }>['levelWeights']): TrollLevel {
  let total = 0
  for (const level of TROLL_LEVELS) total += Math.max(0, weights[level])
  let picked: TrollLevel = 1
  let cumulative = 0
  for (const level of TROLL_LEVELS) {
    const weight = weights[level]
    if (weight <= 0) continue
    picked = level
    cumulative += weight
    if (roll * total < cumulative) return level
  }
  return picked
}
