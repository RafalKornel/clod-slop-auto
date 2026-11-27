import type { NewDesk, OfficeLevelLayout } from '../game'
import { placeBounds, placeSeat } from './desk-place'

/**
 * The six office levels as plain data. Desks sit on a grid: columns 80 apart
 * (centre x 240, 320, 400) and rows 70 apart (top 100, 170).
 * A desk is 48x32, so neighbours in a row are 32 apart and neighbours in a
 * column are 38 apart, both wider than the player's 20-unit diameter. The TV
 * (top, x 280-360), the Maestro's desk (x 40-104, y 280-312) and the drum kit
 * (x 40-104, y 128-168) never move.
 * Each level grows the room to the right or down and puts the entrance on the
 * new outer wall.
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
    newDesks: [desk(320, 100)],
    newSpots: [],
  },
  {
    bounds: { x: 0, y: 0, width: 800, height: 450 },
    entrance: { x: 400, y: 434 },
    newDesks: [desk(400, 100)],
    newSpots: [],
  },
  {
    bounds: { x: 0, y: 0, width: 960, height: 450 },
    entrance: { x: 480, y: 434 },
    newDesks: [desk(240, 170)],
    newSpots: [],
  },
  {
    bounds: { x: 0, y: 0, width: 960, height: 540 },
    entrance: { x: 480, y: 524 },
    newDesks: [desk(320, 170)],
    newSpots: [],
  },
  {
    bounds: { x: 0, y: 0, width: 1120, height: 540 },
    entrance: { x: 560, y: 524 },
    newDesks: [desk(400, 170)],
    newSpots: [],
  },
]
