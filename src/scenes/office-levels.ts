import type { OfficeLevelLayout, SpotPlace } from '../game'
import { placeBounds, placeSeat } from './desk-place'
import type { DeskPlace } from './desk-place'

/**
 * The five office levels as plain data. Desks sit on a grid: columns 120 apart
 * (centre x 120, 240, ...) and rows 90 apart (top 100, 190, 280, 370), which
 * leaves a 58-unit corridor under each row. The TV (top, x 280-360) and the
 * Maestro's desk (x 40-104, y 280-312) never move. Each level grows the room
 * to the right or down and puts the entrance on the new outer wall.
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
    newSpots: [spot(360, 100), spot(480, 100), spot(120, 190), spot(240, 190)],
  },
  {
    bounds: { x: 0, y: 0, width: 800, height: 360 },
    entrance: { x: 400, y: 344 },
    newSpots: [spot(600, 100), spot(720, 100), spot(360, 190), spot(480, 190)],
  },
  {
    bounds: { x: 0, y: 0, width: 800, height: 450 },
    entrance: { x: 400, y: 434 },
    newSpots: [spot(600, 190), spot(720, 190), spot(240, 280), spot(360, 280)],
  },
  {
    bounds: { x: 0, y: 0, width: 960, height: 450 },
    entrance: { x: 480, y: 434 },
    newSpots: [spot(840, 100), spot(840, 190), spot(480, 280), spot(600, 280)],
  },
  {
    bounds: { x: 0, y: 0, width: 960, height: 540 },
    entrance: { x: 480, y: 524 },
    newSpots: [
      spot(720, 280),
      spot(840, 280),
      spot(120, 370),
      spot(240, 370),
      spot(360, 370),
    ],
  },
]
