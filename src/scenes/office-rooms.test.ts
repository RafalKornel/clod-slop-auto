import { describe, expect, it } from 'vitest'
import { ROOMS } from '../rendering'
import { MAP_BOUNDS, UNLOCKABLE_ROOMS } from './office-rooms'

describe('office rooms', () => {
  it('locks exactly rooms that are drawn, inside the map', () => {
    const drawn = ROOMS.map((room) => room.bounds)
    for (const room of Object.values(UNLOCKABLE_ROOMS)) {
      expect(drawn).toContainEqual(room)
      expect(room.x + room.width).toBeLessThanOrEqual(MAP_BOUNDS.x + MAP_BOUNDS.width)
      expect(room.y + room.height).toBeLessThanOrEqual(MAP_BOUNDS.y + MAP_BOUNDS.height)
    }
  })
})
