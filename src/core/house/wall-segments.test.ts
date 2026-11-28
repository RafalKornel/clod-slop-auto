import { describe, expect, it } from 'vitest'
import type { Door, WallLine } from './house'
import { wallSegments } from './wall-segments'

const WALL: WallLine = { axis: 'horizontal', at: 360, from: 0, to: 800, thickness: 8 }
const LEAF = { kind: 'leaf', hinge: 'from', swing: 1 } as const

function door(from: number, to: number, change: Partial<Door> = {}): Door {
  return { axis: 'horizontal', at: 360, from, to, look: LEAF, ...change }
}

describe('wallSegments', () => {
  it('keeps a wall without doors whole', () => {
    expect(wallSegments(WALL, [])).toEqual([WALL])
  })

  it('cuts the door gaps out, in order along the wall', () => {
    const spans = wallSegments(WALL, [door(600, 648), door(296, 344)]).map((s) => [s.from, s.to])
    expect(spans).toEqual([
      [0, 296],
      [344, 600],
      [648, 800],
    ])
  })

  it('ignores doors on another line or axis', () => {
    const others = [door(100, 148, { at: 450 }), door(100, 148, { axis: 'vertical' })]
    expect(wallSegments(WALL, others)).toEqual([WALL])
  })

  it('drops empty pieces when a door sits at the end of the wall', () => {
    const spans = wallSegments(WALL, [door(0, 48), door(752, 800)]).map((s) => [s.from, s.to])
    expect(spans).toEqual([[48, 752]])
  })
})
