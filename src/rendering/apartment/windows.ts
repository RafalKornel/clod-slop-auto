import type { Axis } from '../../core'

/**
 * A window in an outer wall: on the wall line `at`, from `from` to `to` along it. `inside` points
 * from the wall into the room: `1` towards larger coordinates, `-1` towards smaller. Decoration only.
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
 * Windows sit on the top and right outer walls (centred 6 units outside the house), the side the
 * low sun shines in from, so every window casts a patch of light into its room.
 */
export const WINDOWS: readonly WallWindow[] = [
  { axis: 'horizontal', at: -6, from: 200, to: 256, inside: 1 },
  { axis: 'horizontal', at: -6, from: 376, to: 432, inside: 1 },
  { axis: 'horizontal', at: -6, from: 696, to: 752, inside: 1 },
  { axis: 'horizontal', at: -6, from: 832, to: 880, inside: 1 },
  { axis: 'vertical', at: 1126, from: 72, to: 128, inside: -1 },
  { axis: 'vertical', at: 1126, from: 368, to: 424, inside: -1 },
]
