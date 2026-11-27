import { describe, expect, it } from 'vitest'
import { pickGroupSize } from './group-size'

describe('pickGroupSize', () => {
  it('splits the roll by weight: 1:2:3 gives 1 troll the first sixth, 2 trolls the next third, 3 the rest', () => {
    const weights = [1, 2, 3] as const
    expect(pickGroupSize(0, weights)).toBe(1)
    expect(pickGroupSize(0.16, weights)).toBe(1)
    expect(pickGroupSize(0.18, weights)).toBe(2)
    expect(pickGroupSize(0.49, weights)).toBe(2)
    expect(pickGroupSize(0.51, weights)).toBe(3)
    expect(pickGroupSize(0.99, weights)).toBe(3)
  })

  it('never picks a size with weight 0', () => {
    const weights = [0, 1, 0, 1] as const
    for (let roll = 0; roll < 1; roll += 0.05) {
      expect([2, 4]).toContain(pickGroupSize(roll, weights))
    }
    expect(pickGroupSize(0.4, weights)).toBe(2)
    expect(pickGroupSize(0.6, weights)).toBe(4)
  })

  it('picks the largest weighted size for a roll of 1', () => {
    expect(pickGroupSize(1, [3, 1])).toBe(2)
    expect(pickGroupSize(1, [1, 2, 2, 1])).toBe(4)
    expect(pickGroupSize(1, [1, 0])).toBe(1)
  })

  it('gives 1 when every weight is 0', () => {
    expect(pickGroupSize(0, [0, 0, 0])).toBe(1)
    expect(pickGroupSize(0.7, [0, 0])).toBe(1)
    expect(pickGroupSize(1, [0, 0])).toBe(1)
  })

  it('always gives 1 for a single weight', () => {
    expect(pickGroupSize(0, [1])).toBe(1)
    expect(pickGroupSize(1, [1])).toBe(1)
  })
})
