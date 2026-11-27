import type { DeskSpotGate } from '../core'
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
 * Every level has four desk spots. Those of level 1 are open from the start. The
 * later ones are gated: they open one per reached milestone, in the order listed.
 *
 * Sizes: 640x360, 800x360, 800x450, 960x450, 960x540.
 */

function spot(centerX: number, top: number, gate: DeskSpotGate): SpotPlace {
  const place: DeskPlace = { centerX, top }
  return { bounds: placeBounds(place), seat: placeSeat(place), gate }
}

function openSpot(centerX: number, top: number): SpotPlace {
  return spot(centerX, top, { kind: 'none' })
}

/** A spot locked until `milestone` milestones are reached. */
function gatedSpot(milestone: number, centerX: number, top: number): SpotPlace {
  return spot(centerX, top, { kind: 'milestone', number: milestone })
}

export const OFFICE_LEVELS: readonly OfficeLevelLayout[] = [
  {
    bounds: { x: 0, y: 0, width: 640, height: 360 },
    entrance: { x: 320, y: 344 },
    newSpots: [
      openSpot(400, 100),
      openSpot(240, 170),
      openSpot(320, 170),
      openSpot(400, 170),
    ],
  },
  {
    bounds: { x: 0, y: 0, width: 800, height: 360 },
    entrance: { x: 400, y: 344 },
    newSpots: [
      gatedSpot(1, 480, 100),
      gatedSpot(2, 560, 100),
      gatedSpot(3, 480, 170),
      gatedSpot(4, 560, 170),
    ],
  },
  {
    bounds: { x: 0, y: 0, width: 800, height: 450 },
    entrance: { x: 400, y: 434 },
    newSpots: [
      gatedSpot(5, 240, 240),
      gatedSpot(6, 320, 240),
      gatedSpot(7, 400, 240),
      gatedSpot(8, 480, 240),
    ],
  },
  {
    bounds: { x: 0, y: 0, width: 960, height: 450 },
    entrance: { x: 480, y: 434 },
    newSpots: [
      gatedSpot(9, 560, 240),
      gatedSpot(10, 640, 100),
      gatedSpot(11, 640, 170),
      gatedSpot(12, 640, 240),
    ],
  },
  {
    bounds: { x: 0, y: 0, width: 960, height: 540 },
    entrance: { x: 480, y: 524 },
    newSpots: [
      gatedSpot(13, 320, 310),
      gatedSpot(14, 400, 310),
      gatedSpot(15, 480, 310),
      gatedSpot(16, 560, 310),
    ],
  },
]
