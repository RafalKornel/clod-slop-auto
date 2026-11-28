import { describe, expect, it } from 'vitest'
import type { Entrance, Entrances } from '../core'
import { pickEntrance } from './pick-entrance'

const area = { x: 0, y: 0, width: 100, height: 100 }
const porch: Entrance = { at: { x: 10, y: 90 }, area }
const deck: Entrance = { at: { x: 10, y: 10 }, area }

describe('pickEntrance', () => {
  it('takes the only entrance without drawing', () => {
    const random = (): number => {
      throw new Error('drew')
    }
    expect(pickEntrance([porch], random)).toBe(porch)
  })

  it('splits the roll evenly between the entrances', () => {
    const both: Entrances = [porch, deck]
    expect(pickEntrance(both, () => 0)).toBe(porch)
    expect(pickEntrance(both, () => 0.49)).toBe(porch)
    expect(pickEntrance(both, () => 0.5)).toBe(deck)
    expect(pickEntrance(both, () => 0.999)).toBe(deck)
  })
})
