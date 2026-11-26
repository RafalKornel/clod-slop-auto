import type { DeskSpot, GameState, Rect, Vec2 } from '../core'

/** Where one new desk spot goes. */
export type SpotPlace = {
  readonly bounds: Rect
  readonly seat: Vec2
}

/**
 * What one office level looks like, as plain data supplied by `scenes`.
 * Index 0 of a level list is level 1. Existing desks, spots, the TV and the
 * Maestro's desk never move; a level only sets the room, the entrance and
 * adds empty spots.
 */
export type OfficeLevelLayout = {
  /** The whole walkable room at this level. It must contain the previous room. */
  readonly bounds: Rect
  /** Where visitors appear at this level (on the new outer wall). */
  readonly entrance: Vec2
  /** Empty desk spots added when the level is reached. */
  readonly newSpots: readonly SpotPlace[]
}

/** The list of levels. Level `n` is `levels[n - 1]`. */
export type OfficeLevels = readonly OfficeLevelLayout[]

/**
 * Moves the office to `level`: sets the room and entrance and adds the level's
 * spots (ids from `nextEntityNumber`). Everything else is kept as it is.
 */
export function applyOfficeLevel(
  state: GameState,
  level: number,
  layout: OfficeLevelLayout,
): GameState {
  const spots: DeskSpot[] = layout.newSpots.map((place, index) => ({
    id: `spot-${state.nextEntityNumber + index}`,
    bounds: place.bounds,
    seat: place.seat,
  }))
  return {
    ...state,
    office: {
      ...state.office,
      level,
      bounds: layout.bounds,
      entrance: layout.entrance,
      deskSpots: [...state.office.deskSpots, ...spots],
    },
    nextEntityNumber: state.nextEntityNumber + spots.length,
  }
}
