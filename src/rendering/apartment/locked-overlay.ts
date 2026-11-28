import type { Rect } from '../../core'
import type { DrawCommand } from '../draw-command'
import { APARTMENT_COLORS } from './apartment-colors'
import { growRect } from './grow-rect'
import { rectDifference } from './rect-difference'
import { HOUSE, OUTER_WALL, ROOMS, WALLED } from './rooms'

function sameRect(a: Rect, b: Rect): boolean {
  return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height
}

/** A locked room of the walled house, widened over the outer side wall it touches. */
function withSideWalls(room: Rect): Rect {
  const walled = room.y >= WALLED.top && room.y < WALLED.bottom
  const left = walled && room.x <= HOUSE.x ? OUTER_WALL : 0
  const right = walled && room.x + room.width >= HOUSE.x + HOUSE.width ? OUTER_WALL : 0
  return { ...room, x: room.x - left, width: room.width + left + right }
}

/**
 * The parts of the map the office has not reached yet: the locked rooms, less a strip as wide as
 * half an outer wall around every open room, so the open rooms keep their walls lit.
 */
export function lockedAreas(lockedRooms: readonly Rect[]): readonly Rect[] {
  const open = ROOMS.filter((room) => !lockedRooms.some((locked) => sameRect(locked, room.bounds)))
  return open.reduce<readonly Rect[]>(
    (areas, room) => areas.flatMap((area) => rectDifference(area, growRect(room.bounds, OUTER_WALL / 2))),
    lockedRooms.map(withSideWalls),
  )
}

/** A dark translucent cover over every locked part of the apartment, so the next rooms are only hinted. */
export function lockedOverlayCommands(lockedRooms: readonly Rect[]): readonly DrawCommand[] {
  return lockedAreas(lockedRooms).map((area): DrawCommand => ({
    kind: 'rect',
    bounds: area,
    color: APARTMENT_COLORS.locked,
  }))
}
