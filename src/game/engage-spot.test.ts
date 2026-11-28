import { describe, expect, it } from 'vitest'
import { Office, Troll, distance } from '../core'
import type { HouseLayout, Vec2 } from '../core'
import { engageSpot } from './engage-spot'
import { makeState } from './testing'

/** A wall at x 200 across the 400x300 test office, with a door at y 200..280. */
const HOUSE: HouseLayout = {
  walls: [{ axis: 'vertical', at: 200, from: 0, to: 300, thickness: 8 }],
  railings: [],
  openings: [{ axis: 'vertical', at: 200, from: 200, to: 280, look: { kind: 'stairs', down: 1 } }],
}

function trollAt(position: Vec2, radius = 10): Troll {
  return new Troll({
    id: 'enemy-1',
    variant: 'eta-guy',
    level: 1,
    position,
    radius,
    health: 100,
    maxHealth: 100,
    secondsUntilAttack: 0,
    push: { kind: 'none' },
    activity: { kind: 'roaming', heading: 0, secondsUntilTurn: 1 },
  })
}

const base = makeState()
const office = new Office({ ...base.office, house: HOUSE })

describe('engageSpot', () => {
  it('keeps the enemy own spot when it is clear and on the Clod side', () => {
    const clodAt = { x: 300, y: 100 }
    const enemy = trollAt({ x: 350, y: 100 })
    expect(engageSpot(enemy, clodAt, 20, office)).toEqual(enemy.engagePoint(clodAt, 20))
  })

  it('never stands across a wall from the Clod: it turns the spot round to the Clod side', () => {
    // The Clod sits 14 right of the wall face; the troll is behind the wall, straight left.
    const clodAt = { x: 220, y: 100 }
    const enemy = trollAt({ x: 100, y: 100 })
    const spot = engageSpot(enemy, clodAt, 20, office)
    expect(distance(spot, clodAt)).toBeCloseTo(20)
    expect(office.isClear(spot, enemy.radius)).toBe(true)
    expect(office.wallBetween(spot, clodAt)).toBe(false)
    expect(spot.x).toBeGreaterThan(205)
  })

  it('keeps the largest troll fully on the floor beside a Clod near a wall', () => {
    const clodAt = { x: 240, y: 40 }
    const enemy = trollAt({ x: 100, y: 40 }, 26)
    const spot = engageSpot(enemy, clodAt, 36, office)
    expect(office.isClear(spot, 26)).toBe(true)
    expect(office.wallBetween(spot, clodAt)).toBe(false)
  })
})
