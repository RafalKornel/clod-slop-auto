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
 *
 * Sizes: 640x360, 800x360, 800x450, 960x450, 960x540.
 */

function spot(centerX: number, top: number): SpotPlace {
  const place: DeskPlace = { centerX, top }
  return { bounds: placeBounds(place), seat: placeSeat(place) }
}

export const OFFICE_LEVELS: readonly OfficeLevelLayout[] = [
  {
    bounds: { x: 0, y: 0, width: 640, height: 360 },
    entrance: { x: 320, y: 344 },
    newSpots: [spot(400, 100), spot(240, 170), spot(320, 170), spot(400, 170)],
  },
  {
    bounds: { x: 0, y: 0, width: 800, height: 360 },
    entrance: { x: 400, y: 344 },
    newSpots: [spot(480, 100), spot(560, 100), spot(480, 170), spot(560, 170)],
  },
  {
    bounds: { x: 0, y: 0, width: 800, height: 450 },
    entrance: { x: 400, y: 434 },
    newSpots: [spot(240, 240), spot(320, 240), spot(400, 240), spot(480, 240)],
  },
  {
    bounds: { x: 0, y: 0, width: 960, height: 450 },
    entrance: { x: 480, y: 434 },
    newSpots: [spot(560, 240), spot(640, 100), spot(640, 170), spot(640, 240)],
  },
  {
    bounds: { x: 0, y: 0, width: 960, height: 540 },
    entrance: { x: 480, y: 524 },
    newSpots: [
      spot(240, 310),
      spot(320, 310),
      spot(400, 310),
      spot(480, 310),
      spot(560, 310),
    ],
  },
]
