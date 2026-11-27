import type { OfficeLevelLayout, SpotPlace } from '../game'
import { placeBounds, placeSeat } from './desk-place'
import type { DeskPlace } from './desk-place'

/**
 * The five office levels as plain data. Desks sit on a grid: columns 80 apart
 * (centre x 240, 320, 400, ...) and rows 70 apart (top 100, 170, 240, 310).
 * A desk is 48x32, so neighbours in a row are 32 apart and neighbours in a
 * column are 38 apart, both wider than the player's 20-unit diameter. The TV
 * (top, x 280-360), the Maestro's desk (x 40-104, y 280-312) and the drum kit
 * (x 40-104, y 128-168) never move.
 * Each level grows the room to the right or down and puts the entrance on the
 * new outer wall.
 * Every level has four desk spots, all locked at first: they open one per reached
 * milestone, in the order listed, so level `n` has milestones 4n-3 to 4n.
 *
 * Sizes: 640x360, 800x360, 800x450, 960x450, 960x540.
 */

/** A spot locked until `milestone` milestones are reached. */
function spot(milestone: number, centerX: number, top: number): SpotPlace {
  const place: DeskPlace = { centerX, top }
  return {
    bounds: placeBounds(place),
    seat: placeSeat(place),
    gate: { kind: 'milestone', number: milestone },
  }
}

export const OFFICE_LEVELS: readonly OfficeLevelLayout[] = [
  {
    bounds: { x: 0, y: 0, width: 640, height: 360 },
    entrance: { x: 320, y: 344 },
    newSpots: [spot(1, 400, 100), spot(2, 240, 170), spot(3, 320, 170), spot(4, 400, 170)],
  },
  {
    bounds: { x: 0, y: 0, width: 800, height: 360 },
    entrance: { x: 400, y: 344 },
    newSpots: [spot(5, 480, 100), spot(6, 560, 100), spot(7, 480, 170), spot(8, 560, 170)],
  },
  {
    bounds: { x: 0, y: 0, width: 800, height: 450 },
    entrance: { x: 400, y: 434 },
    newSpots: [spot(9, 240, 240), spot(10, 320, 240), spot(11, 400, 240), spot(12, 480, 240)],
  },
  {
    bounds: { x: 0, y: 0, width: 960, height: 450 },
    entrance: { x: 480, y: 434 },
    newSpots: [spot(13, 560, 240), spot(14, 640, 100), spot(15, 640, 170), spot(16, 640, 240)],
  },
  {
    bounds: { x: 0, y: 0, width: 960, height: 540 },
    entrance: { x: 480, y: 524 },
    newSpots: [spot(17, 320, 310), spot(18, 400, 310), spot(19, 480, 310), spot(20, 560, 310)],
  },
]
