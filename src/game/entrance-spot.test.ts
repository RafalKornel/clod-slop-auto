import { describe, expect, it } from 'vitest'
import { entranceSpot } from './entrance-spot'

const area = { x: 0, y: 0, width: 400, height: 300 }

describe('entranceSpot', () => {
  it('is the spot of the entrance', () => {
    expect(entranceSpot({ at: { x: 200, y: 280 }, area }, 10)).toEqual({ x: 200, y: 280 })
  })

  it('keeps the whole body inside the area', () => {
    expect(entranceSpot({ at: { x: 0, y: 300 }, area }, 16)).toEqual({ x: 16, y: 284 })
    expect(entranceSpot({ at: { x: 400, y: 0 }, area }, 16)).toEqual({ x: 384, y: 16 })
  })
})
