import { describe, expect, it } from 'vitest'
import { getSpriteImage } from '../../assets'
import { APARTMENT_HOUSE, postSide, wallRects } from '../../core'
import type { Rect } from '../../core'
import { FURNITURE } from './furniture'
import type { Placement } from './furniture'
import { lookSprite } from './furniture-commands'
import { growRect } from './grow-rect'
import { HOUSE, INTERIOR_WALL, ROOMS } from './rooms'

/**
 * A desk (32 high) and the Clod seated in front of it: the seat is 8 below the desk, the Clod
 * 32x32 around it, so it ends 24 below the desk.
 */
const DESK_AND_CLOD_HEIGHT = 32 + 24

/** Jayson's figure, copied from `scenes` like the objects below. */
const jayson: Rect = { x: 268, y: 308, width: 32, height: 32 }

/**
 * The game objects that the decoration must leave clear, copied from `scenes` (rendering may
 * not import it): TV with its stand, drum kit, and the desk of every level with its seated Clod
 * (docs/art/APARTMENT_PLAN.md). Jayson is checked with them.
 */
const FIXED: readonly Rect[] = [
  { x: 162, y: 240, width: 96, height: 32 },
  { x: 384, y: 244, width: 64, height: 40 },
  ...[
    [304, 468],
    [528, 320],
    [456, 136],
    [76, 576],
    [168, 32],
    [76, 316],
  ].map(([centerX = 0, top = 0]) => ({ x: centerX - 24, y: top, width: 48, height: DESK_AND_CLOD_HEIGHT })),
]

/** Where visitors appear (the porch, the upper deck and its corners) and where the player starts. */
const ENTRANCES = [
  { x: 304, y: 746 },
  { x: 304, y: 170 },
  { x: 40, y: 153 },
  { x: 560, y: 153 },
  { x: 304, y: 580 },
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
  it('keeps the rooms inside the map without overlaps', () => {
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

  it('keeps the openings and the entrances clear of furniture', () => {
    for (const opening of APARTMENT_HOUSE.openings) {
      const reach = INTERIOR_WALL / 2 + 24
      const length = opening.to - opening.from
      const gap: Rect =
        opening.axis === 'horizontal'
          ? { x: opening.from, y: opening.at - reach, width: length, height: reach * 2 }
          : { x: opening.at - reach, y: opening.from, width: reach * 2, height: length }
      for (const piece of [...pieces, jayson]) {
        expect(overlaps(piece, gap), JSON.stringify([piece, opening])).toBe(false)
      }
    }
    for (const entrance of ENTRANCES) {
      const around = growRect({ ...entrance, width: 0, height: 0 }, 12)
      for (const piece of pieces) expect(overlaps(piece, around), JSON.stringify(piece)).toBe(false)
    }
  })

  it('keeps furniture and Jayson out of every wall and railing, which block movement', () => {
    // A piece may only tuck an edge under a wall face: at most half a post deep. Jayson may not
    // touch a wall at all.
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
})
