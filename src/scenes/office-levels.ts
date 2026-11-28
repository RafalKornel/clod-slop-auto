import type { NewDesk, OfficeLevelLayout } from '../game'
import { placeBounds, placeSeat } from './desk-place'

/**
 * The six office levels as plain data. The office is Jayson's apartment (docs/art/APARTMENT_PLAN.md):
 * each level's new strip of floor is a new room, and the level's new desk moves into that room.
 *
 * | Desk | Level | centre x, top | Room |
 * |---|---|---|---|
 * | 1 | 1 | 240, 100 | living room (`office-layout.ts`) |
 * | 2 | 2 | 720, 160 | kitchen |
 * | 3 | 3 | 560, 376 | back deck |
 * | 4 | 4 | 880, 220 | bedroom |
 * | 5 | 5 | 320, 468 | shed |
 * | 6 | 6 | 1040, 300 | den |
 *
 * A desk is 48x32 and its Clod (32x32) sits just below it (`placeSeat`). Every desk and its Clod
 * are inside its level's room, clear of the walls and railings (which block everyone, see
 * `APARTMENT_HOUSE` in `core`), far more than the player's 20-unit diameter from every other desk,
 * and clear of the TV (top, x 280-360), Jayson (x 552-584, y 72-104) and the drum kit
 * (x 40-104, y 128-168), which never move. Where a wall leaves no room for a troll's spot below a
 * Clod, the troll stands beside it instead (`engageSpot` in `game`).
 * Each level grows the room to the right or down and puts the entrance in the newest room, clear
 * of its walls and railings for the player (the deck entrances sit above the deck railing).
 * Every seat, entrance and spot can be reached through the doors at every level
 * (`office-reachability.test.ts`).
 * Level 1 starts with one desk (see `office-layout.ts`) and every later level adds one empty desk,
 * so there are six at most. No level has desk spots: the spot rules stay in `game` for later use.
 *
 * Sizes: 640x360, 800x360, 800x450, 960x450, 960x540, 1120x540.
 */

function desk(centerX: number, top: number): NewDesk {
  const place = { centerX, top }
  return { bounds: placeBounds(place), seat: placeSeat(place) }
}

export const OFFICE_LEVELS: readonly OfficeLevelLayout[] = [
  {
    bounds: { x: 0, y: 0, width: 640, height: 360 },
    entrance: { x: 320, y: 344 },
    newDesks: [],
    newSpots: [],
  },
  {
    bounds: { x: 0, y: 0, width: 800, height: 360 },
    entrance: { x: 400, y: 344 },
    newDesks: [desk(720, 160)],
    newSpots: [],
  },
  {
    bounds: { x: 0, y: 0, width: 800, height: 450 },
    entrance: { x: 400, y: 428 },
    newDesks: [desk(560, 376)],
    newSpots: [],
  },
  {
    bounds: { x: 0, y: 0, width: 960, height: 450 },
    entrance: { x: 480, y: 428 },
    newDesks: [desk(880, 220)],
    newSpots: [],
  },
  {
    bounds: { x: 0, y: 0, width: 960, height: 540 },
    entrance: { x: 480, y: 524 },
    newDesks: [desk(320, 468)],
    newSpots: [],
  },
  {
    bounds: { x: 0, y: 0, width: 1120, height: 540 },
    entrance: { x: 560, y: 524 },
    newDesks: [desk(1040, 300)],
    newSpots: [],
  },
]
