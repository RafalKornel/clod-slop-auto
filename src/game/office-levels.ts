import type { Desk, DeskSpot, DeskSpotGate, Entrances, GameState, Rect, Vec2 } from '../core'

/** Where one new desk spot goes. */
export type SpotPlace = {
  readonly bounds: Rect
  readonly seat: Vec2
  readonly gate: DeskSpotGate
}

/** Where one new desk goes. */
export type NewDesk = {
  readonly bounds: Rect
  readonly seat: Vec2
}

/**
 * What one office level looks like, as plain data supplied by `scenes`.
 * Index 0 of a level list is level 1. Existing desks, spots, the TV, Jayson
 * and the drum kit never move; a level only sets the locked rooms,
 * the entrances and adds empty desks and desk spots.
 */
export type OfficeLevelLayout = {
  /** The map's outer edge. It must contain the previous one. */
  readonly bounds: Rect
  /** The rooms still closed at this level. A level never closes a room again. */
  readonly lockedRooms: readonly Rect[]
  /** Where DMCA agents and the tutorial's visitors appear at this level. */
  readonly entrances: Entrances
  /** Where trolls appear at this level, each spot as likely as any other. */
  readonly trollEntrances: Entrances
  /** Empty desks the player gets for free when the level is reached. */
  readonly newDesks: readonly NewDesk[]
  /** Empty desk spots added when the level is reached. */
  readonly newSpots: readonly SpotPlace[]
}

/** The list of levels. Level `n` is `levels[n - 1]`. */
export type OfficeLevels = readonly OfficeLevelLayout[]

/**
 * Moves the office to `level`: sets the locked rooms and entrances and adds the level's desks and spots
 * (ids from `nextEntityNumber`, desks first). Everything else is kept as it is.
 */
export function applyOfficeLevel(
  state: GameState,
  level: number,
  layout: OfficeLevelLayout,
): GameState {
  const desks: Desk[] = layout.newDesks.map((place, index) => ({
    id: `desk-${state.nextEntityNumber + index}`,
    bounds: place.bounds,
    seat: place.seat,
  }))
  const spots: DeskSpot[] = layout.newSpots.map((place, index) => ({
    id: `spot-${state.nextEntityNumber + desks.length + index}`,
    bounds: place.bounds,
    seat: place.seat,
    gate: place.gate,
  }))
  const office = state.office.withLevel(level, layout, desks, spots)
  return state.withOffice(office).consumeEntityNumbers(desks.length + spots.length)
}
