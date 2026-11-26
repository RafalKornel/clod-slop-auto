import { describe, expect, it } from 'vitest'
import { ZERO, add, distance, length, normalize, scale, subtract } from './vec2'

describe('vec2', () => {
  it('adds, subtracts and scales', () => {
    expect(add({ x: 1, y: 2 }, { x: 3, y: 4 })).toEqual({ x: 4, y: 6 })
    expect(subtract({ x: 3, y: 4 }, { x: 1, y: 2 })).toEqual({ x: 2, y: 2 })
    expect(scale({ x: 1, y: -2 }, 3)).toEqual({ x: 3, y: -6 })
  })

  it('measures length and distance', () => {
    expect(length({ x: 3, y: 4 })).toBe(5)
    expect(distance({ x: 1, y: 1 }, { x: 4, y: 5 })).toBe(5)
  })

  it('normalizes to length one', () => {
    expect(normalize({ x: 0, y: -8 })).toEqual({ x: 0, y: -1 })
    expect(length(normalize({ x: 1, y: 1 }))).toBeCloseTo(1)
  })

  it('keeps the zero vector at zero', () => {
    expect(normalize(ZERO)).toEqual(ZERO)
  })
})
