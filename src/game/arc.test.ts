import { describe, expect, it } from 'vitest'
import { circleInSector, sweepEntryFraction } from './arc'
import type { Sector } from './arc'

// Aims right, 90 degrees wide, range 50, from (0, 0).
const sector: Sector = {
  origin: { x: 0, y: 0 },
  aimAngle: 0,
  arcWidth: Math.PI / 2,
  range: 50,
}

function polar(angle: number, radius: number) {
  return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius }
}

describe('circleInSector', () => {
  it('hits a point straight ahead', () => {
    expect(circleInSector(sector, { x: 30, y: 0 }, 0)).toBe(true)
  })

  it('hits a point just inside the arc edge and misses just outside', () => {
    expect(circleInSector(sector, polar(Math.PI / 4 - 0.01, 30), 0)).toBe(true)
    expect(circleInSector(sector, polar(Math.PI / 4 + 0.01, 30), 0)).toBe(false)
    expect(circleInSector(sector, polar(-Math.PI / 4 + 0.01, 30), 0)).toBe(true)
    expect(circleInSector(sector, polar(-Math.PI / 4 - 0.01, 30), 0)).toBe(false)
  })

  it('counts a circle whose body overlaps the arc edge', () => {
    expect(circleInSector(sector, polar(Math.PI / 4 + 0.1, 30), 6)).toBe(true)
  })

  it('hits at exactly the range and misses beyond it', () => {
    expect(circleInSector(sector, { x: 50, y: 0 }, 0)).toBe(true)
    expect(circleInSector(sector, { x: 50.5, y: 0 }, 0)).toBe(false)
    expect(circleInSector(sector, { x: 54, y: 0 }, 5)).toBe(true)
  })

  it('hits something inside the player body, whatever the direction', () => {
    expect(circleInSector(sector, { x: -4, y: 0 }, 10)).toBe(true)
  })

  it('misses something behind the player', () => {
    expect(circleInSector(sector, { x: -20, y: 0 }, 5)).toBe(false)
  })

  it('wraps angles across the -PI/PI seam', () => {
    const left: Sector = { ...sector, aimAngle: Math.PI }
    expect(circleInSector(left, { x: -30, y: -2 }, 0)).toBe(true)
    expect(circleInSector(left, { x: 30, y: 0 }, 0)).toBe(false)
  })
})

// A quarter-circle-ish arc of 1.6 rad pointing right from the origin.
const wideSector: Sector = { origin: { x: 0, y: 0 }, aimAngle: 0, arcWidth: 1.6, range: 100 }

describe('sweepEntryFraction', () => {
  it('is 0 for a circle holding the origin', () => {
    expect(sweepEntryFraction(wideSector, { x: 0, y: 0 }, 5)).toBe(0)
    expect(sweepEntryFraction(wideSector, { x: 3, y: 0 }, 5)).toBe(0)
  })

  it('is 0.5 for a centred circle and grows towards the far edge', () => {
    expect(sweepEntryFraction(wideSector, { x: 50, y: 0 }, 0.001)).toBeCloseTo(0.5)
    const near = sweepEntryFraction(wideSector, { x: 50, y: 30 }, 1)
    const far = sweepEntryFraction(wideSector, { x: 50, y: -30 }, 1)
    expect(near).toBeGreaterThan(0.5)
    expect(far).toBeLessThan(0.5)
  })

  it('is earlier for a circle that spans more of the arc', () => {
    const small = sweepEntryFraction(wideSector, { x: 50, y: 30 }, 1)
    const large = sweepEntryFraction(wideSector, { x: 50, y: 30 }, 10)
    expect(large).toBeLessThan(small)
  })

  it('clamps to the trailing and leading edges', () => {
    expect(sweepEntryFraction(wideSector, { x: 50, y: -100 }, 1)).toBe(0)
    expect(sweepEntryFraction(wideSector, { x: 50, y: 100 }, 1)).toBe(1)
  })

  it('agrees with circleInSector: a circle entered within the arc is in the sector', () => {
    for (const y of [-40, -20, 0, 20, 40]) {
      const center = { x: 60, y }
      if (circleInSector(wideSector, center, 4)) {
        const fraction = sweepEntryFraction(wideSector, center, 4)
        expect(fraction).toBeGreaterThanOrEqual(0)
        expect(fraction).toBeLessThanOrEqual(1)
      }
    }
  })
})
