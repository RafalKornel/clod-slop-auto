import type { TrollWave } from './tuning'

/**
 * Picks how many trolls a random wave sends, from a 0..1 roll, by weight: index 0 of
 * `weights` is one troll, index 1 is two, and so on. Each size owns a share of
 * the roll in proportion to its weight. Sizes with weight 0 are never picked.
 * A roll of 1 or more picks the largest size with weight. If no size has weight,
 * the result is 1.
 */
export function pickGroupSize(roll: number, weights: Extract<TrollWave, { kind: 'random' }>['groupSizeWeights']): number {
  let total = 0
  for (const weight of weights) total += Math.max(0, weight)
  if (total <= 0) return 1
  let picked = 1
  let cumulative = 0
  let size = 0
  for (const weight of weights) {
    size += 1
    if (weight <= 0) continue
    picked = size
    cumulative += weight
    if (roll * total < cumulative) return size
  }
  return picked
}
