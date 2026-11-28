import { ANIMATIONS } from '../../assets'
import { animationFrame } from '../animation-frame'
import type { DrawCommand } from '../draw-command'
import { LOOK } from '../palette'
import { doorCommands } from './door-commands'
import { CEILING_FAN_SPOT, FURNITURE } from './furniture'
import { placementCommand, spriteAt, standingPieceCommands } from './furniture-commands'
import { growRect } from './grow-rect'
import { rectDifference } from './rect-difference'
import { HOUSE, INTERIOR_WALL, OUTER_WALL, ROOMS } from './rooms'
import { sunlightCommands } from './sunlight-commands'
import { tileCommands } from './tiles'
import { wallCommands } from './wall-commands'
import { DOORS, RAILINGS, WALLS } from './walls'
import { windowCommands } from './window-commands'
import { WINDOWS } from './windows'

/** Floor tiles share one world grid, so rooms and the sand around the house meet without seams. */
const GRID_ORIGIN = { x: 0, y: 0 }
const FAN_ALPHA = 0.5

/** Sand around the house, as far as the camera can show past the floor, then every room's floor. */
const FLOORS: readonly DrawCommand[] = [
  ...rectDifference(growRect(HOUSE, LOOK.wallMargin), HOUSE).flatMap((area) =>
    tileCommands(area, 'floor-sand', GRID_ORIGIN),
  ),
  ...ROOMS.flatMap((room) => tileCommands(room.bounds, room.floor, GRID_ORIGIN)),
]

/** Deck railings, walls with their posts and windows, then the door leaves and the deck stairs. */
const STRUCTURE: readonly DrawCommand[] = [
  ...RAILINGS.flatMap((railing) => tileCommands(railing, railing.sprite, railing)),
  ...wallCommands(WALLS, DOORS),
  ...WINDOWS.flatMap((wallWindow) => windowCommands(wallWindow, OUTER_WALL)),
  ...DOORS.flatMap(doorCommands),
]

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

/** Walls, door leaves, deck railings and stairs. Decoration only: none of it blocks movement. */
export function apartmentStructureCommands(): readonly DrawCommand[] {
  return STRUCTURE
}

/** The living-room ceiling fan, half see-through, drawn above the characters. */
export function ceilingFanCommands(timeSeconds: number): readonly DrawCommand[] {
  return [spriteAt(animationFrame(ANIMATIONS['ceiling-fan'], timeSeconds, 0), CEILING_FAN_SPOT, FAN_ALPHA)]
}
