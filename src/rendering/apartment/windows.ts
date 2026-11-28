import type { Axis } from '../../core'

/**
 * A window in a wall of the house: on the wall line `at`, from `from` to `to` along it. `inside`
 * points from the wall into the room: `1` towards larger coordinates, `-1` towards smaller.
 * Decoration only.
 */
export type WallWindow = {
  readonly axis: Axis
  readonly at: number
  readonly from: number
  readonly to: number
  readonly inside: 1 | -1
}

/*
 * Plain one-line entries: `tools/apartment_preview.py` reads this file as text.
 * Windows sit on the house's back (deck side) and right walls, the side the low sun shines in from,
 * so every window casts a patch of light into its room.
 */
export const WINDOWS: readonly WallWindow[] = [
  { axis: 'horizontal', at: 224, from: 48, to: 104, inside: 1 },
  { axis: 'horizontal', at: 224, from: 184, to: 240, inside: 1 },
  { axis: 'horizontal', at: 224, from: 508, to: 564, inside: 1 },
  { axis: 'vertical', at: 606, from: 344, to: 400, inside: -1 },
  { axis: 'vertical', at: 606, from: 556, to: 612, inside: -1 },
]
