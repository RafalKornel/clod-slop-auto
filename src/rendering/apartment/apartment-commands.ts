import { ANIMATIONS } from '../../assets'
import type { HouseLayout } from '../../core'
import { animationFrame } from '../animation-frame'
import type { DrawCommand } from '../draw-command'
import { LOOK } from '../palette'
import { APARTMENT_COLORS } from './apartment-colors'
import { doorCommands } from './door-commands'
import { CEILING_FAN_SPOT, FURNITURE } from './furniture'
import { placementCommand, spriteAt, standingPieceCommands } from './furniture-commands'
import { growRect } from './grow-rect'
import { railingCommands } from './railing-commands'
import { rectDifference } from './rect-difference'
import { HOUSE, INTERIOR_WALL, OUTER_WALL, ROOMS } from './rooms'
import { sunlightCommands } from './sunlight-commands'
import { tileCommands } from './tiles'
import { wallCommands } from './wall-commands'
import { windowCommands } from './window-commands'
import { WINDOWS } from './windows'

/** Floor tiles share one world grid, so rooms and the sand around the house meet without seams. */
const GRID_ORIGIN = { x: 0, y: 0 }
const FAN_ALPHA = 0.5

/** Sand around the house, as far as the camera can show past the floor, then every room's floor, shaded darker. */
const FLOORS: readonly DrawCommand[] = [
  ...rectDifference(growRect(HOUSE, LOOK.wallMargin), HOUSE).flatMap((area) =>
    tileCommands(area, 'floor-sand', GRID_ORIGIN),
  ),
  ...ROOMS.flatMap((room) => tileCommands(room.bounds, room.floor, GRID_ORIGIN)),
  ...ROOMS.map((room): DrawCommand => ({ kind: 'rect', bounds: room.bounds, color: APARTMENT_COLORS.floorShade })),
]

/** Deck railings, walls with their posts and windows, then the door leaves and the deck stairs. */
function structureCommands(house: HouseLayout): readonly DrawCommand[] {
  return [
    ...railingCommands(house.railings, house.doors),
    ...wallCommands(house.walls, house.doors),
    ...WINDOWS.flatMap((wallWindow) => windowCommands(wallWindow, OUTER_WALL)),
    ...house.doors.flatMap(doorCommands),
  ]
}

/** The structure of the last house drawn: the house never changes during a game. */
let structureCache: { readonly house: HouseLayout; readonly commands: readonly DrawCommand[] } | null = null

/** Sunset light from every window, lying on the floor and the rugs. */
const SUNLIGHT = sunlightCommands(WINDOWS, ROOMS, { house: HOUSE, outer: OUTER_WALL, interior: INTERIOR_WALL })

const RUGS = FURNITURE.filter((placement) => placement.layer === 'rug')
const PIECES = FURNITURE.filter((placement) => placement.layer === 'furniture')

/** The whole apartment's floor: sand outside, tiles in every room, rugs, then the sunlight on top. */
export function apartmentFloorCommands(timeSeconds: number): readonly DrawCommand[] {
  return [...FLOORS, ...RUGS.map((rug) => placementCommand(rug, timeSeconds)), ...SUNLIGHT]
}

/** Every piece of furniture with its drop shadow, animated ones at this moment. Drawn before the walls. */
export function apartmentFurnitureCommands(timeSeconds: number): readonly DrawCommand[] {
  return PIECES.flatMap((piece) => standingPieceCommands(piece, timeSeconds))
}

/**
 * Walls, door leaves, deck railings and stairs of `house` (the office's, the same layout physics
 * collides with: walls and railings block, doors are gaps).
 */
export function apartmentStructureCommands(house: HouseLayout): readonly DrawCommand[] {
  if (structureCache === null || structureCache.house !== house) {
    structureCache = { house, commands: structureCommands(house) }
  }
  return structureCache.commands
}

/** The living-room ceiling fan, half see-through, drawn above the characters. */
export function ceilingFanCommands(timeSeconds: number): readonly DrawCommand[] {
  return [spriteAt(animationFrame(ANIMATIONS['ceiling-fan'], timeSeconds, 0), CEILING_FAN_SPOT, FAN_ALPHA)]
}
