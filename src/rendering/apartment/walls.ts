import type { SpriteId } from '../../assets'

/** `horizontal` runs left to right at y = `at`; `vertical` runs top to bottom at x = `at`. */
export type Axis = 'horizontal' | 'vertical'

/** A straight wall centred on the line `at`, spanning `from` to `to` along its axis. */
export type WallLine = {
  readonly axis: Axis
  readonly at: number
  readonly from: number
  readonly to: number
  readonly thickness: number
}

/**
 * What fills a door gap. `leaf`: a door swung open 90 degrees, hinged at the gap's `from` or
 * `to` end, opening towards larger (`1`) or smaller (`-1`) coordinates. `stairs`: wooden steps
 * going down towards larger coordinates.
 */
export type DoorLook =
  | { readonly kind: 'leaf'; readonly hinge: 'from' | 'to'; readonly swing: 1 | -1 }
  | { readonly kind: 'stairs' }

/** A gap in a wall (or a railing) on the line `at`, from `from` to `to`. */
export type Door = {
  readonly axis: Axis
  readonly at: number
  readonly from: number
  readonly to: number
  readonly look: DoorLook
}

/** A strip tiled with a railing sprite; the tile grid starts at the strip's top-left corner. */
export type Railing = {
  readonly sprite: SpriteId
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

/*
 * Plain one-line entries: `tools/apartment_preview.py` reads this file as text.
 * Outer walls (12 thick) are centred 6 units outside the house; interior walls (8 thick) on the
 * shared room edge. Wall ends get a post cap, so the outer corners are closed by posts.
 */
export const WALLS: readonly WallLine[] = [
  { axis: 'horizontal', at: -6, from: -6, to: 1126, thickness: 12 },
  { axis: 'horizontal', at: 546, from: -6, to: 1126, thickness: 12 },
  { axis: 'vertical', at: 1126, from: -6, to: 546, thickness: 12 },
  { axis: 'vertical', at: -6, from: -6, to: 360, thickness: 12 },
  { axis: 'vertical', at: -6, from: 450, to: 546, thickness: 12 },
  { axis: 'vertical', at: 640, from: 0, to: 360, thickness: 8 },
  { axis: 'vertical', at: 800, from: 0, to: 450, thickness: 8 },
  { axis: 'vertical', at: 960, from: 0, to: 540, thickness: 8 },
  { axis: 'horizontal', at: 360, from: 0, to: 800, thickness: 8 },
  { axis: 'horizontal', at: 450, from: 800, to: 960, thickness: 8 },
  { axis: 'horizontal', at: 192, from: 960, to: 1120, thickness: 8 },
]

/** Door gaps, 48 wide. The deck stairs sit in the gap of the deck railing. */
export const DOORS: readonly Door[] = [
  { axis: 'vertical', at: 640, from: 144, to: 192, look: { kind: 'leaf', hinge: 'from', swing: 1 } },
  { axis: 'horizontal', at: 360, from: 296, to: 344, look: { kind: 'leaf', hinge: 'from', swing: 1 } },
  { axis: 'vertical', at: 800, from: 280, to: 328, look: { kind: 'leaf', hinge: 'to', swing: 1 } },
  { axis: 'horizontal', at: 450, from: 720, to: 768, look: { kind: 'stairs' } },
  { axis: 'vertical', at: 960, from: 300, to: 348, look: { kind: 'leaf', hinge: 'to', swing: 1 } },
  { axis: 'horizontal', at: 192, from: 1016, to: 1064, look: { kind: 'leaf', hinge: 'from', swing: 1 } },
]

/**
 * The open sides of the back deck: its outer (left) edge and its edge above the shed, with a gap
 * for the stairs. The rail runs along the top rows of `railing-h` and the left columns of
 * `railing-v`, so the strips are shifted to centre the rail on the edge.
 */
export const RAILINGS: readonly Railing[] = [
  { sprite: 'railing-v', x: -9, y: 360, width: 32, height: 90 },
  { sprite: 'railing-h', x: 0, y: 441, width: 720, height: 32 },
  { sprite: 'railing-h', x: 768, y: 441, width: 32, height: 32 },
]
