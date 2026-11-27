import { describe, expect, it } from 'vitest'
import { groupPosition } from './troll-group'

const ROOM = { x: 0, y: 0, width: 400, height: 300 }
const ENTRANCE = { x: 200, y: 290 }

describe('groupPosition', () => {
  it('puts a single troll exactly at the entrance', () => {
    expect(groupPosition(ENTRANCE, 0, 1, 24, 10, ROOM)).toEqual(ENTRANCE)
  })

  it('places a group side by side, centred on the entrance, spacing apart', () => {
    expect(groupPosition(ENTRANCE, 0, 3, 24, 10, ROOM).x).toBe(176)
    expect(groupPosition(ENTRANCE, 1, 3, 24, 10, ROOM).x).toBe(200)
    expect(groupPosition(ENTRANCE, 2, 3, 24, 10, ROOM).x).toBe(224)
    expect(groupPosition(ENTRANCE, 0, 2, 24, 10, ROOM).x).toBe(188)
    expect(groupPosition(ENTRANCE, 1, 2, 24, 10, ROOM).x).toBe(212)
  })

  it('keeps the entrance height when the troll fits inside the room', () => {
    expect(groupPosition(ENTRANCE, 2, 3, 24, 10, ROOM).y).toBe(290)
  })

  it('keeps every troll inside the room, allowing for its radius', () => {
    expect(groupPosition(ENTRANCE, 0, 3, 500, 16, ROOM)).toEqual({ x: 16, y: 284 })
    expect(groupPosition(ENTRANCE, 2, 3, 500, 16, ROOM).x).toBe(400 - 16)
  })
})
