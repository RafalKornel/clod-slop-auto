import { describe, expect, it } from 'vitest'
import type { Rect } from '../../core'
import type { DrawCommand } from '../draw-command'
import { tileCommands } from './tiles'

const ORIGIN = { x: 0, y: 0 }

type Part = { readonly source: Rect; readonly bounds: Rect }

function parts(commands: readonly DrawCommand[]): readonly Part[] {
  return commands.flatMap((command) =>
    command.kind === 'sprite-part' ? [{ source: command.source, bounds: command.bounds }] : [],
  )
}

function area(list: readonly Part[]): number {
  return list.reduce((sum, part) => sum + part.bounds.width * part.bounds.height, 0)
}

describe('tileCommands', () => {
  it('lays whole tiles on the grid when the area is on the grid', () => {
    const list = parts(tileCommands({ x: 0, y: 0, width: 64, height: 32 }, 'floor-wood', ORIGIN))
    expect(list).toEqual([
      { source: { x: 0, y: 0, width: 32, height: 32 }, bounds: { x: 0, y: 0, width: 32, height: 32 } },
      { source: { x: 0, y: 0, width: 32, height: 32 }, bounds: { x: 32, y: 0, width: 32, height: 32 } },
    ])
  })

  it('cuts the tiles at an off-grid room edge instead of stretching them', () => {
    // The back deck starts at y 360, in the middle of the tile row 352..384.
    const list = parts(tileCommands({ x: 0, y: 360, width: 32, height: 90 }, 'floor-deck', ORIGIN))
    expect(list.map((part) => part.bounds)).toEqual([
      { x: 0, y: 360, width: 32, height: 24 },
      { x: 0, y: 384, width: 32, height: 32 },
      { x: 0, y: 416, width: 32, height: 32 },
      { x: 0, y: 448, width: 32, height: 2 },
    ])
    expect(list[0]?.source).toEqual({ x: 0, y: 8, width: 32, height: 24 })
    expect(list[3]?.source).toEqual({ x: 0, y: 0, width: 32, height: 2 })
    for (const { source, bounds } of list) {
      expect([source.width, source.height]).toEqual([bounds.width, bounds.height])
    }
  })

  it('covers the area exactly, without gaps or overlaps', () => {
    const room = { x: 960, y: 192, width: 160, height: 348 }
    const list = parts(tileCommands(room, 'floor-wood', ORIGIN))
    expect(area(list)).toBe(room.width * room.height)
    for (const { bounds } of list) {
      expect(bounds.x).toBeGreaterThanOrEqual(room.x)
      expect(bounds.y).toBeGreaterThanOrEqual(room.y)
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(room.x + room.width)
      expect(bounds.y + bounds.height).toBeLessThanOrEqual(room.y + room.height)
    }
  })

  it('handles areas left of and above the origin, as the sand around the house', () => {
    const list = parts(tileCommands({ x: -32, y: -20, width: 40, height: 20 }, 'floor-sand', ORIGIN))
    expect(list.map((part) => part.source)).toEqual([
      { x: 0, y: 12, width: 32, height: 20 },
      { x: 0, y: 12, width: 8, height: 20 },
    ])
    expect(area(list)).toBe(40 * 20)
  })

  it('anchors the grid at the given origin', () => {
    const list = parts(tileCommands({ x: 0, y: 441, width: 40, height: 32 }, 'railing-h', { x: 0, y: 441 }))
    expect(list.map((part) => part.bounds)).toEqual([
      { x: 0, y: 441, width: 32, height: 32 },
      { x: 32, y: 441, width: 8, height: 32 },
    ])
  })
})
