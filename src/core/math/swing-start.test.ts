import { describe, expect, it } from 'vitest'
import { sweepLeadAngle, swingStartAngle } from './swing-start'

describe('swingStartAngle', () => {
  it('starts a quarter of the arc behind the aim', () => {
    expect(swingStartAngle(0, 2.4)).toBeCloseTo(-0.6)
    expect(swingStartAngle(-Math.PI / 2, 2)).toBeCloseTo(-Math.PI / 2 - 0.5)
  })

  it('ends three quarters of the arc past the aim, so the arc keeps its full width', () => {
    const aim = 1
    const arcWidth = 2
    const end = swingStartAngle(aim, arcWidth) + arcWidth
    expect(end).toBeCloseTo(aim + (3 * arcWidth) / 4)
  })
})

describe('swingStartAngle, backhand', () => {
  it('starts a quarter of the arc on the other side of the aim', () => {
    expect(swingStartAngle(0, 2.4, -1)).toBeCloseTo(0.6)
  })
})

describe('sweepLeadAngle', () => {
  it('moves from the start towards larger angles on a forehand and smaller on a backhand', () => {
    expect(sweepLeadAngle(0, 2, 1, 0.5)).toBeCloseTo(1)
    expect(sweepLeadAngle(0, 2, -1, 0.5)).toBeCloseTo(-1)
    expect(sweepLeadAngle(1, 2, -1, 0)).toBeCloseTo(1)
  })
})
