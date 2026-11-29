import type { Entrances } from '../core'
import type { NewDesk, OfficeLevelLayout } from '../game'
import { placeBounds, placeSeat } from './desk-place'
import {
  BOAT_SPOT,
  MAP_BOUNDS,
  PORCH_ENTRANCE,
  UNLOCKABLE_ROOMS,
  UPPER_DECK_ENTRANCE,
  UPPER_DECK_LEFT_SPOT,
  UPPER_DECK_RIGHT_SPOT,
} from './office-rooms'

/**
 * The six office levels as plain data. The office is Jayson's apartment (docs/art/APARTMENT_PLAN.md):
 * the whole map is there from the start, each level opens the next room, and the level's new desk
 * stands in that room (the last level opens two rooms; the toilet has no desk).
 *
 * | Desk | Level | centre x, top | Opens |
 * |---|---|---|---|
 * | 1 | 1 | 304, 468 | main room and porch (`office-layout.ts`) |
 * | 2 | 2 | 528, 320 | kitchen |
 * | 3 | 3 | 456, 136 | upper deck |
 * | 4 | 4 | 76, 576 | bedroom |
 * | 5 | 5 | 168, 32 | concrete deck |
 * | 6 | 6 | 76, 316 | server room (and toilet) |
 *
 * A desk is 48x32 and its Clod (32x32) sits just below it (`placeSeat`). Every desk and its Clod
 * are inside its level's room, clear of the walls and railings (which block everyone, see
 * `APARTMENT_HOUSE` in `core`), far more than the player's 20-unit diameter from every other desk,
 * and clear of the TV, Jayson and the drum kit in the main room, which never move. Where a wall
 * leaves no room for a troll's spot below a Clod, the troll stands beside it instead (`engageSpot`
 * in `game`).
 * DMCA agents come up the porch; once the upper deck is open (level 3) they come from there too.
 * Trolls come up the porch, from level 3 also at the upper deck's two top corners, and from level 5
 * also off the boat moored beside the concrete deck.
 * Every seat, entrance and spot can be reached through the openings at every level
 * (`office-reachability.test.ts`).
 * Level 1 starts with one desk (see `office-layout.ts`) and every later level adds one empty desk,
 * so there are six at most. No level has desk spots: the spot rules stay in `game` for later use.
 */

function desk(centerX: number, top: number): NewDesk {
  const place = { centerX, top }
  return { bounds: placeBounds(place), seat: placeSeat(place) }
}

const { kitchen, upperDeck, bedroom, concreteDeck, serverRoom, toilet } = UNLOCKABLE_ROOMS
const PORCH_ONLY: Entrances = [PORCH_ENTRANCE]
const PORCH_AND_DECK: Entrances = [PORCH_ENTRANCE, UPPER_DECK_ENTRANCE]
const PORCH_SPOTS: Entrances = [PORCH_ENTRANCE]
const PORCH_AND_CORNERS: Entrances = [PORCH_ENTRANCE, UPPER_DECK_LEFT_SPOT, UPPER_DECK_RIGHT_SPOT]
const ALL_SPOTS: Entrances = [...PORCH_AND_CORNERS, BOAT_SPOT]

export const OFFICE_LEVELS: readonly OfficeLevelLayout[] = [
  {
    bounds: MAP_BOUNDS,
    lockedRooms: [kitchen, upperDeck, bedroom, concreteDeck, serverRoom, toilet],
    entrances: PORCH_ONLY,
    trollEntrances: PORCH_SPOTS,
    newDesks: [],
    newSpots: [],
  },
  {
    bounds: MAP_BOUNDS,
    lockedRooms: [upperDeck, bedroom, concreteDeck, serverRoom, toilet],
    entrances: PORCH_ONLY,
    trollEntrances: PORCH_SPOTS,
    newDesks: [desk(528, 320)],
    newSpots: [],
  },
  {
    bounds: MAP_BOUNDS,
    lockedRooms: [bedroom, concreteDeck, serverRoom, toilet],
    entrances: PORCH_AND_DECK,
    trollEntrances: PORCH_AND_CORNERS,
    newDesks: [desk(456, 136)],
    newSpots: [],
  },
  {
    bounds: MAP_BOUNDS,
    lockedRooms: [concreteDeck, serverRoom, toilet],
    entrances: PORCH_AND_DECK,
    trollEntrances: PORCH_AND_CORNERS,
    newDesks: [desk(76, 576)],
    newSpots: [],
  },
  {
    bounds: MAP_BOUNDS,
    lockedRooms: [serverRoom, toilet],
    entrances: PORCH_AND_DECK,
    trollEntrances: ALL_SPOTS,
    newDesks: [desk(168, 32)],
    newSpots: [],
  },
  {
    bounds: MAP_BOUNDS,
    lockedRooms: [],
    entrances: PORCH_AND_DECK,
    trollEntrances: ALL_SPOTS,
    newDesks: [desk(76, 316)],
    newSpots: [],
  },
]
