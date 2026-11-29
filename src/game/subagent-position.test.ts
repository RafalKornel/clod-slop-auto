import { describe, expect, it } from 'vitest'
import { distance } from '../core'
import { besideClod } from './subagent-position'
import { makeState } from './testing'

const { office } = makeState()
const SHAPE = { offset: 36, reach: 44, radius: 6 }
const clod = { x: 200, y: 150 }

describe('besideClod', () => {
  it('appears apart from the Clod, on the side the forehand sweeps', () => {
    const player = { x: 200, y: 190 }
    const spot = besideClod(office, clod, player, SHAPE)
    expect(spot.x).toBeGreaterThan(clod.x)
    expect(distance(spot, clod)).toBeCloseTo(SHAPE.offset, 6)
    expect(distance(spot, player)).toBeCloseTo(40, 6)
  })

  it('stays within the whip reach when the Clod is further out', () => {
    const player = { x: 200, y: 210 }
    const spot = besideClod(office, clod, player, SHAPE)
    expect(distance(spot, player)).toBeCloseTo(SHAPE.reach, 6)
    expect(distance(spot, clod)).toBeGreaterThanOrEqual(SHAPE.offset)
  })

  it('keeps its distance when the player stands on the Clod', () => {
    expect(distance(besideClod(office, clod, clod, SHAPE), clod)).toBeCloseTo(SHAPE.offset, 6)
  })

  it('takes the other side at the edge of the floor', () => {
    const edge = { x: office.bounds.x + office.bounds.width - 10, y: 150 }
    const spot = besideClod(office, edge, { x: edge.x, y: 190 }, SHAPE)
    expect(spot.x).toBeLessThan(edge.x)
  })

  it('stays on the Clod when neither side is free', () => {
    const shape = { ...SHAPE, offset: 2000 }
    expect(besideClod(office, clod, { x: 200, y: 190 }, shape)).toEqual(clod)
  })
})
