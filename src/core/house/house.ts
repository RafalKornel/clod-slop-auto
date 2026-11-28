/** `horizontal` runs left to right at y = `at`; `vertical` runs top to bottom at x = `at`. */
export type Axis = 'horizontal' | 'vertical'

/** A straight wall or railing centred on the line `at`, spanning `from` to `to` along its axis. */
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

/** A gap in a wall (or a railing) on the line `at`, from `from` to `to`. Nothing blocks it. */
export type Door = {
  readonly axis: Axis
  readonly at: number
  readonly from: number
  readonly to: number
  readonly look: DoorLook
}

/**
 * The fixed structure of the house: one source for drawing and for collision. Walls (with a post
 * cap at each end) and railings block every character; doors are gaps cut out of both.
 */
export type HouseLayout = {
  readonly walls: readonly WallLine[]
  readonly railings: readonly WallLine[]
  readonly doors: readonly Door[]
}

/** A house with no walls: only the office bounds block. For tests and plain rooms. */
export const EMPTY_HOUSE: HouseLayout = { walls: [], railings: [], doors: [] }

/** Side of the square post cap on each end of a wall piece: one unit wider than the wall on each face. */
export function postSide(thickness: number): number {
  return thickness + 2
}
