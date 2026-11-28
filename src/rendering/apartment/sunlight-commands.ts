import type { Rect, Vec2 } from '../../core'
import type { DrawCommand } from '../draw-command'
import { APARTMENT_COLORS } from './apartment-colors'
import { axisRect } from './axis-rect'
import { lightPatchCorners, polygonStrips, rectIntersection } from './light-patch'
import type { Room } from './rooms'
import type { WallWindow } from './windows'

/** The way the low sun's light travels across the floor: down and to the left. */
export const SUN_SWEEP: Vec2 = { x: -64, y: 96 }
/** Height of one strip of a light patch: the patch edge steps like pixel art. */
const STRIP = 4

/** The walls around the apartment, as the light patches need them. */
export type WallSizes = { readonly house: Rect; readonly outer: number; readonly interior: number }

/** `room` without the half interior walls on its inner sides; sides on the house edge stay as they are. */
export function roomFloor(room: Rect, walls: WallSizes): Rect {
  const inset = walls.interior / 2
  const right = room.x + room.width
  const bottom = room.y + room.height
  const left = room.x > walls.house.x ? room.x + inset : room.x
  const top = room.y > walls.house.y ? room.y + inset : room.y
  const grownRight = right < walls.house.x + walls.house.width ? right - inset : right
  const grownBottom = bottom < walls.house.y + walls.house.height ? bottom - inset : bottom
  return { x: left, y: top, width: grownRight - left, height: grownBottom - top }
}

/** The rooms a window looks into: the one just inside the middle of the window (none if it is not on a room). */
export function windowRooms(wallWindow: WallWindow, rooms: readonly Room[], walls: WallSizes): readonly Room[] {
  const across = wallWindow.at + wallWindow.inside * (walls.outer / 2 + 1)
  const probe = axisRect(wallWindow.axis, (wallWindow.from + wallWindow.to) / 2, 0, across, 0)
  return rooms
    .filter(
      (room) =>
        probe.x >= room.bounds.x &&
        probe.x < room.bounds.x + room.bounds.width &&
        probe.y >= room.bounds.y &&
        probe.y < room.bounds.y + room.bounds.height,
    )
    .slice(0, 1)
}

/** The floor strips a window's light patch covers, cut to its room so it never lies on a wall. */
export function sunlightStrips(wallWindow: WallWindow, rooms: readonly Room[], walls: WallSizes): readonly Rect[] {
  const strips = polygonStrips(lightPatchCorners(wallWindow, walls.outer, SUN_SWEEP), STRIP)
  return windowRooms(wallWindow, rooms, walls).flatMap((room) => {
    const floor = roomFloor(room.bounds, walls)
    return strips.flatMap((strip) => rectIntersection(strip, floor))
  })
}

/** Warm, see-through sunset light on the floor below every window. Drawn above rugs, below furniture. */
export function sunlightCommands(
  windows: readonly WallWindow[],
  rooms: readonly Room[],
  walls: WallSizes,
): readonly DrawCommand[] {
  return windows.flatMap((wallWindow) =>
    sunlightStrips(wallWindow, rooms, walls).map((bounds): DrawCommand => ({
      kind: 'rect',
      bounds,
      color: APARTMENT_COLORS.sunlight,
    })),
  )
}
