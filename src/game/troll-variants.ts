import type { TrollVariant } from '../core'

/** Every troll variant. A spawn picks index `floor(roll * length)`. */
export const TROLL_VARIANTS: readonly [TrollVariant, ...TrollVariant[]] = [
  'eta-guy',
  'old-gpu-guy',
  'fake-download-guy',
]

/** Picks a variant from a 0..1 roll (a roll of 1 or more picks the last). */
export function pickVariant(roll: number): TrollVariant {
  const index = Math.floor(roll * TROLL_VARIANTS.length)
  const clamped = Math.max(0, Math.min(TROLL_VARIANTS.length - 1, index))
  return TROLL_VARIANTS[clamped] ?? TROLL_VARIANTS[0]
}
