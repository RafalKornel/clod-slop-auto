import { describe, expect, it } from 'vitest'
import { getSpriteImage } from '../../assets'
import { APARTMENT_HOUSE, postSide, wallRects } from '../../core'
import type { Rect } from '../../core'
import { doorLeafBounds } from './door-commands'
import { FURNITURE } from './furniture'
import type { Placement } from './furniture'
import { lookSprite } from './furniture-commands'
import { growRect } from './grow-rect'
import { HOUSE, INTERIOR_WALL, ROOMS } from './rooms'

const DOORS = APARTMENT_HOUSE.doors

/**
 * A desk (32 high) and the Clod seated in front of it: the seat is 8 below the desk, the Clod
 * 32x32 around it, so it ends 24 below the desk.
 */
const DESK_AND_CLOD_HEIGHT = 32 + 24

/** Jayson's figure, copied from `scenes` like the objects below. */
const jayson: Rect = { x: 552, y: 72, width: 32, height: 32 }

/**
 * The game objects that the decoration must leave clear, copied from `scenes` (rendering may
 * not import it): TV with its stand, drum kit, and the desk of every level with its seated Clod
 * (docs/art/APARTMENT_PLAN.md). Jayson is checked with them.
 */
const FIXED: readonly Rect[] = [
  { x: 272, y: 12, width: 96, height: 32 },
  { x: 40, y: 128, width: 64, height: 40 },
  ...[
    [240, 100],
    [720, 160],
    [560, 376],
    [880, 220],
    [320, 468],
    [1040, 300],
  ].map(([centerX = 0, top = 0]) => ({ x: centerX - 24, y: top, width: 48, height: DESK_AND_CLOD_HEIGHT })),
]

/** Where the office entrance of each level is: the player and enemies come in there. */
const ENTRANCES = [
  { x: 320, y: 344 },
  { x: 400, y: 344 },
  { x: 400, y: 428 },
  { x: 480, y: 428 },
  { x: 480, y: 524 },
  { x: 560, y: 524 },
]

function boundsOf(placement: Placement): Rect {
  const { width, height } = getSpriteImage(lookSprite(placement.look, 0, 0)).size
  return { x: placement.x, y: placement.y, width, height }
}

function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height
}

function inside(rect: Rect, outer: Rect): boolean {
  return (
    rect.x >= outer.x &&
    rect.y >= outer.y &&
    rect.x + rect.width <= outer.x + outer.width &&
    rect.y + rect.height <= outer.y + outer.height
  )
}

const pieces = FURNITURE.filter((placement) => placement.layer === 'furniture').map(boundsOf)
describe('apartment layout', () => {
  it('fills the house with rooms that do not overlap', () => {
    const area = ROOMS.reduce((sum, room) => sum + room.bounds.width * room.bounds.height, 0)
    expect(area).toBe(HOUSE.width * HOUSE.height)
    for (const [index, room] of ROOMS.entries()) {
      expect(inside(room.bounds, HOUSE)).toBe(true)
      for (const other of ROOMS.slice(index + 1)) expect(overlaps(room.bounds, other.bounds)).toBe(false)
    }
  })

  it('keeps every piece of furniture inside one room', () => {
    for (const placement of FURNITURE) {
      const bounds = boundsOf(placement)
      expect(ROOMS.some((room) => inside(bounds, room.bounds)), JSON.stringify(placement)).toBe(true)
    }
  })

  it('keeps furniture and Jayson off the desks, the TV and the drum kit, and furniture off Jayson', () => {
    for (const piece of [...pieces, jayson]) {
      for (const fixed of FIXED) expect(overlaps(piece, fixed), JSON.stringify(piece)).toBe(false)
    }
    for (const piece of pieces) expect(overlaps(piece, jayson), JSON.stringify(piece)).toBe(false)
  })

  it('keeps the door gaps, the door leaves and the entrances clear of furniture', () => {
    for (const door of DOORS) {
      const reach = INTERIOR_WALL / 2 + 24
      const gap: Rect =
        door.axis === 'horizontal'
          ? { x: door.from, y: door.at - reach, width: door.to - door.from, height: reach * 2 }
          : { x: door.at - reach, y: door.from, width: reach * 2, height: door.to - door.from }
      const leaf = door.look.kind === 'leaf' ? [doorLeafBounds(door, door.look.hinge, door.look.swing)] : []
      for (const piece of [...pieces, jayson]) {
        for (const clear of [gap, ...leaf]) expect(overlaps(piece, clear), JSON.stringify(piece)).toBe(false)
      }
    }
    for (const entrance of ENTRANCES) {
      const around = growRect({ ...entrance, width: 0, height: 0 }, 12)
      for (const piece of pieces) expect(overlaps(piece, around)).toBe(false)
    }
  })

  it('keeps furniture and Jayson out of every wall and railing, which block movement', () => {
    // A piece may only tuck an edge under a wall face, as the kitchen counters do at the side
    // walls: at most half a post deep. Jayson may not touch a wall at all.
    const tuck = postSide(INTERIOR_WALL) / 2
    const depth = (piece: Rect, wall: Rect): number =>
      Math.min(
        Math.min(piece.x + piece.width, wall.x + wall.width) - Math.max(piece.x, wall.x),
        Math.min(piece.y + piece.height, wall.y + wall.height) - Math.max(piece.y, wall.y),
      )
    const deep = wallRects(APARTMENT_HOUSE).flatMap((wall) =>
      pieces.filter((piece) => overlaps(piece, wall) && depth(piece, wall) > tuck).map((piece) => [piece, wall]),
    )
    expect(deep).toEqual([])
    for (const wall of wallRects(APARTMENT_HOUSE)) expect(overlaps(jayson, wall)).toBe(false)
  })

  it('swings every door leaf into a room, clear of the desks', () => {
    for (const door of DOORS) {
      if (door.look.kind !== 'leaf') continue
      const leaf = doorLeafBounds(door, door.look.hinge, door.look.swing)
      expect(ROOMS.some((room) => inside(leaf, room.bounds))).toBe(true)
      for (const fixed of FIXED) expect(overlaps(leaf, fixed)).toBe(false)
    }
  })
})
