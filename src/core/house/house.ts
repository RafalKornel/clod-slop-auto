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
 * What lies in a gap. `open`: nothing, a plain doorway. `stairs`: wooden steps going down towards
 * smaller (`-1`) or larger (`1`) coordinates.
 */
export type OpeningLook =
  | { readonly kind: 'open' }
  | { readonly kind: 'stairs'; readonly down: 1 | -1 }

/** A gap in a wall (or a railing) on the line `at`, from `from` to `to`. Nothing blocks it. */
export type Opening = {
  readonly axis: Axis
  readonly at: number
  readonly from: number
  readonly to: number
  readonly look: OpeningLook
}

/**
 * The fixed structure of the house: one source for drawing and for collision. Walls (with a post
 * cap at each end) and railings block every character; openings are gaps cut out of both.
 */
export type HouseLayout = {
  readonly walls: readonly WallLine[]
  readonly railings: readonly WallLine[]
  readonly openings: readonly Opening[]
}

/** A house with no walls: only the office bounds block. For tests and plain rooms. */
export const EMPTY_HOUSE: HouseLayout = { walls: [], railings: [], openings: [] }

/** Side of the square post cap on each end of a wall piece: one unit wider than the wall on each face. */
export function postSide(thickness: number): number {
  return thickness + 2
}
