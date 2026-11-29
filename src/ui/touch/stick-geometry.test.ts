import { describe, expect, it } from 'vitest'
import { stickOffset } from './stick-geometry'

describe('stickOffset', () => {
  it('measures the push in radii', () => {
    expect(stickOffset({ x: 100, y: 100 }, { x: 130, y: 100 }, 60)).toEqual({ x: 0.5, y: 0 })
  })

  it('stops at the rim', () => {
    expect(stickOffset({ x: 0, y: 0 }, { x: 0, y: -600 }, 60)).toEqual({ x: 0, y: -1 })
  })
})
