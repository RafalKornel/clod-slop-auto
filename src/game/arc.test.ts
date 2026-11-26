import { describe, expect, it } from 'vitest'
import { circleInSector } from './arc'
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
