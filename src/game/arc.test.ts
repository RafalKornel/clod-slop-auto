import { describe, expect, it } from 'vitest'
import { sweepEntryForRect } from './arc'
import type { Sector } from './arc'

// An arc of 1.6 rad that starts at -0.8 rad (centred on the right) from the origin, range 100.
const wideSector: Sector = { origin: { x: 0, y: 0 }, startAngle: -0.8, arcWidth: 1.6, range: 100 }

describe('sweepEntryForRect', () => {
  it('is 0 for a rectangle holding the origin', () => {
    expect(sweepEntryForRect(wideSector, { x: -5, y: -5, width: 10, height: 10 })).toBe(0)
  })

  it('is the earliest point of the rectangle the leading edge touches', () => {
    // A thin box straight ahead sits near the middle of the arc: offset 0.8 of 1.6.
    const entry = sweepEntryForRect(wideSector, { x: 49, y: -2, width: 2, height: 4 })
    expect(entry).not.toBeNull()
    expect(entry).toBeGreaterThan(0.4)
    expect(entry).toBeLessThan(0.5)
  })

  it('is earlier for a rectangle the leading edge reaches first at its trailing corner', () => {
    // Both boxes are ahead; the one on the trailing (negative-angle) side is reached sooner.
    const trailing = sweepEntryForRect(wideSector, { x: 50, y: -30, width: 4, height: 4 })
    const leading = sweepEntryForRect(wideSector, { x: 50, y: 26, width: 4, height: 4 })
    expect(trailing).not.toBeNull()
    expect(leading).not.toBeNull()
    expect(trailing).toBeLessThan(leading ?? 0)
  })

  it('is null for a rectangle behind the arc or beyond its range', () => {
    expect(sweepEntryForRect(wideSector, { x: -30, y: -2, width: 4, height: 4 })).toBeNull()
    expect(sweepEntryForRect(wideSector, { x: 200, y: -2, width: 4, height: 4 })).toBeNull()
  })
})
