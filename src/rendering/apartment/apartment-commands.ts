import { ANIMATIONS } from '../../assets'
import type { SpriteId } from '../../assets'
import type { HouseLayout } from '../../core'
import { animationFrame } from '../animation-frame'
import type { DrawCommand } from '../draw-command'
import { LOOK } from '../palette'
import { APARTMENT_COLORS } from './apartment-colors'
import { floatingCommands } from './float-commands'
import { AFLOAT, FURNITURE } from './furniture'
import { placementCommand, standingPieceCommands } from './furniture-commands'
import { railingCommands } from './railing-commands'
import { HOUSE, INTERIOR_WALL, OUTER_WALL, ROOMS, SCENERY_REACH, WATER } from './rooms'
import { openingCommands } from './stair-commands'
import { dimmedScenery } from './scenery-dim'
import { sunlightCommands } from './sunlight-commands'
import { tileCommands } from './tiles'
import { wallCommands } from './wall-commands'
import { windowCommands } from './window-commands'
import { WINDOWS } from './windows'

/** Floor tiles share one world grid, so rooms and the sand around the house meet without seams. */
const GRID_ORIGIN = { x: 0, y: 0 }

/** The sand beside and below the map, far enough for wide screens. */
const SAND = {
  x: HOUSE.x - SCENERY_REACH,
  y: HOUSE.y,
  width: HOUSE.width + SCENERY_REACH * 2,
  height: HOUSE.height + LOOK.wallMargin,
}

/** The sand around the house. Never changes. */
const SAND_FLOOR: readonly DrawCommand[] = tileCommands(SAND, 'floor-sand', GRID_ORIGIN)

/** Every room's floor, then the shade over each. Never changes. */
const ROOM_FLOORS: readonly DrawCommand[] = [
  ...ROOMS.flatMap((room) => tileCommands(room.bounds, room.floor, GRID_ORIGIN)),
  ...ROOMS.map((room): DrawCommand => ({ kind: 'rect', bounds: room.bounds, color: APARTMENT_COLORS.floorShade })),
]

/** The water tiles for each frame of its loop, built once per frame. */
const waterTilesByFrame = new Map<SpriteId, readonly DrawCommand[]>()

/** The water above the house at this moment: its tiles show the current frame of the loop. */
function waterCommands(timeSeconds: number): readonly DrawCommand[] {
  const frame = animationFrame(ANIMATIONS['floor-water'], timeSeconds, 0)
  let tiles = waterTilesByFrame.get(frame)
  if (tiles === undefined) {
    tiles = tileCommands(WATER, frame, GRID_ORIGIN)
    waterTilesByFrame.set(frame, tiles)
  }
  return tiles
}

/** Railings, walls with their posts and windows, then the stairs. Dimmed as scenery. */
function structureCommands(house: HouseLayout): readonly DrawCommand[] {
  return dimmedScenery([
    ...railingCommands(house.railings, house.openings),
    ...wallCommands(house.walls, house.openings),
    ...WINDOWS.flatMap((wallWindow) => windowCommands(wallWindow, OUTER_WALL)),
    ...house.openings.flatMap(openingCommands),
  ])
}

/** The structure of the last house drawn: the house never changes during a game. */
let structureCache: { readonly house: HouseLayout; readonly commands: readonly DrawCommand[] } | null = null

/** Sunset light from every window, lying on the floor and the rugs. */
const SUNLIGHT = sunlightCommands(WINDOWS, ROOMS, { house: HOUSE, outer: OUTER_WALL, interior: INTERIOR_WALL })

const RUGS = FURNITURE.filter((placement) => placement.layer === 'rug')
const PIECES = FURNITURE.filter((placement) => placement.layer === 'furniture')

/** The whole apartment's floor: sand and water outside (the water animated), tiles in every room, rugs, then the sunlight on top. */
export function apartmentFloorCommands(timeSeconds: number): readonly DrawCommand[] {
  return [
    ...SAND_FLOOR,
    ...waterCommands(timeSeconds),
    ...ROOM_FLOORS,
    ...dimmedScenery(RUGS.map((rug) => placementCommand(rug, timeSeconds))),
    ...SUNLIGHT,
  ]
}

/**
 * Every piece of furniture with its drop shadow, animated ones at this moment, dimmed as scenery.
 * The boat rides the waves. Drawn before the walls.
 */
export function apartmentFurnitureCommands(timeSeconds: number): readonly DrawCommand[] {
  return [
    ...dimmedScenery(PIECES.flatMap((piece) => standingPieceCommands(piece, timeSeconds))),
    ...AFLOAT.flatMap((piece) => floatingCommands(piece, timeSeconds)),
  ]
}

/**
 * Walls, railings and stairs of `house` (the office's, the same layout physics collides with:
 * walls and railings block, openings are gaps).
 */
export function apartmentStructureCommands(house: HouseLayout): readonly DrawCommand[] {
  if (structureCache === null || structureCache.house !== house) {
    structureCache = { house, commands: structureCommands(house) }
  }
  return structureCache.commands
}
