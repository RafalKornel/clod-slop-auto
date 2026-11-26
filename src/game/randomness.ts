import type { RandomSource } from '../core'

/**
 * `value` scaled by a random factor from `1 - spread` to `1 + spread`. `spread` is a
 * fraction (0.2 is ±20%). A roll of 0.5 leaves the value as it is.
 */
export function spreadBy(value: number, spread: number, random: RandomSource): number {
  return value * (1 + (random() * 2 - 1) * spread)
}
