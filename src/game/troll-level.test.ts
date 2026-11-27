import { describe, expect, it } from 'vitest'
import { pickTrollLevel } from './troll-level'

describe('pickTrollLevel', () => {
  it('splits the roll by weight: 1:2:3 gives level 1 the first sixth, level 2 the next third, level 3 the rest', () => {
    const weights = { 1: 1, 2: 2, 3: 3, 4: 0 }
    expect(pickTrollLevel(0, weights)).toBe(1)
    expect(pickTrollLevel(0.16, weights)).toBe(1)
    expect(pickTrollLevel(0.18, weights)).toBe(2)
    expect(pickTrollLevel(0.49, weights)).toBe(2)
    expect(pickTrollLevel(0.51, weights)).toBe(3)
    expect(pickTrollLevel(0.99, weights)).toBe(3)
  })

  it('never picks a level with weight 0', () => {
    const weights = { 1: 1, 2: 0, 3: 0, 4: 0 }
    for (let roll = 0; roll < 1; roll += 0.05) {
      expect(pickTrollLevel(roll, weights)).toBe(1)
    }
    const skipsMiddle = { 1: 1, 2: 0, 3: 1, 4: 0 }
    expect(pickTrollLevel(0.4, skipsMiddle)).toBe(1)
    expect(pickTrollLevel(0.6, skipsMiddle)).toBe(3)
  })

  it('picks the last weighted level for a roll of 1', () => {
    expect(pickTrollLevel(1, { 1: 1, 2: 2, 3: 0, 4: 0 })).toBe(2)
    expect(pickTrollLevel(1, { 1: 1, 2: 2, 3: 3, 4: 0 })).toBe(3)
  })

  it('picks the huge level 4 by its weight', () => {
    const weights = { 1: 1, 2: 0, 3: 0, 4: 1 }
    expect(pickTrollLevel(0.4, weights)).toBe(1)
    expect(pickTrollLevel(0.6, weights)).toBe(4)
  })

  it('picks the only weighted level whatever the roll', () => {
    expect(pickTrollLevel(0.3, { 1: 0, 2: 0, 3: 5, 4: 0 })).toBe(3)
    expect(pickTrollLevel(1, { 1: 0, 2: 0, 3: 5, 4: 0 })).toBe(3)
  })
})
