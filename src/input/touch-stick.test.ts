import { describe, expect, it } from 'vitest'
import { STICK_DEAD_ZONE, stickDirection } from './touch-stick'

describe('stickDirection', () => {
  it('does not move inside the dead zone', () => {
    expect(stickDirection({ x: 0, y: 0 })).toEqual({ x: 0, y: 0 })
    expect(stickDirection({ x: STICK_DEAD_ZONE - 0.01, y: 0 })).toEqual({ x: 0, y: 0 })
  })

  it('gives a full push in any direction past the dead zone', () => {
    expect(stickDirection({ x: STICK_DEAD_ZONE, y: 0 })).toEqual({ x: 1, y: 0 })
    expect(stickDirection({ x: 0, y: -1 })).toEqual({ x: 0, y: -1 })
    expect(stickDirection({ x: -0.5, y: 0 })).toEqual({ x: -1, y: 0 })
    expect(stickDirection({ x: 0, y: 0.5 })).toEqual({ x: 0, y: 1 })
  })

  it('snaps to the nearest of eight directions', () => {
    expect(stickDirection({ x: 0.9, y: 0.2 })).toEqual({ x: 1, y: 0 })
    expect(stickDirection({ x: 0.7, y: 0.5 })).toEqual({ x: 1, y: 1 })
    expect(stickDirection({ x: -0.6, y: -0.7 })).toEqual({ x: -1, y: -1 })
    expect(stickDirection({ x: -0.9, y: 0.1 })).toEqual({ x: -1, y: 0 })
  })
})
