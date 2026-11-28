import { describe, expect, it } from 'vitest'
import type { Rect } from '../../core'
import { APARTMENT_COLORS } from './apartment-colors'
import { HOUSE, INTERIOR_WALL, OUTER_WALL, ROOMS } from './rooms'
import { roomFloor, sunlightCommands, sunlightStrips, windowRooms } from './sunlight-commands'
import { WINDOWS } from './windows'

const WALLS = { house: HOUSE, outer: OUTER_WALL, interior: INTERIOR_WALL }

function inside(inner: Rect, outer: Rect): boolean {
  return (
    inner.x >= outer.x &&
    inner.y >= outer.y &&
    inner.x + inner.width <= outer.x + outer.width &&
    inner.y + inner.height <= outer.y + outer.height
  )
}

describe('roomFloor', () => {
  it('leaves out half an interior wall on the inner sides only', () => {
    expect(roomFloor({ x: 456, y: 0, width: 144, height: 240 }, WALLS)).toEqual({ x: 460, y: 0, width: 140, height: 236 })
    expect(roomFloor({ x: 0, y: 464, width: 152, height: 336 }, WALLS)).toEqual({
      x: 0,
      y: 468,
      width: 148,
      height: 332,
    })
  })
})

describe('windowRooms', () => {
  it('finds the room behind a top window and behind a right window', () => {
    const top = windowRooms({ axis: 'horizontal', at: 224, from: 184, to: 240, inside: 1 }, ROOMS, WALLS)
    const right = windowRooms({ axis: 'vertical', at: 606, from: 344, to: 400, inside: -1 }, ROOMS, WALLS)
    expect(top.map((room) => room.name)).toEqual(['main room'])
    expect(right.map((room) => room.name)).toEqual(['kitchen'])
  })

  it('finds nothing for a window away from the house', () => {
    expect(windowRooms({ axis: 'horizontal', at: -100, from: 200, to: 256, inside: 1 }, ROOMS, WALLS)).toEqual([])
  })
})

describe('sunlightStrips', () => {
  it('starts at the window and steps down to the left', () => {
    const strips = sunlightStrips({ axis: 'horizontal', at: 224, from: 184, to: 240, inside: 1 }, ROOMS, WALLS)
    expect(strips[0]).toEqual({ x: 183, y: 230, width: 56, height: 4 })
    expect(strips[1]).toEqual({ x: 180, y: 234, width: 56, height: 4 })
  })

  it('keeps every window patch on the floor of its own room, off the walls', () => {
    for (const wallWindow of WINDOWS) {
      const [room] = windowRooms(wallWindow, ROOMS, WALLS)
      expect(room).toBeDefined()
      if (!room) continue
      const strips = sunlightStrips(wallWindow, ROOMS, WALLS)
      expect(strips.length).toBeGreaterThan(0)
      for (const strip of strips) expect(inside(strip, roomFloor(room.bounds, WALLS))).toBe(true)
    }
  })
})

describe('sunlightCommands', () => {
  it('draws one see-through warm rect per strip', () => {
    const commands = sunlightCommands(WINDOWS, ROOMS, WALLS)
    const strips = WINDOWS.flatMap((wallWindow) => sunlightStrips(wallWindow, ROOMS, WALLS))
    expect(commands).toEqual(strips.map((bounds) => ({ kind: 'rect', bounds, color: APARTMENT_COLORS.sunlight })))
  })
})
