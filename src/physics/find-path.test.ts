import { describe, expect, it } from 'vitest'
import { EMPTY_HOUSE, segmentRectDistance } from '../core'
import type { HouseLayout, Office, Vec2 } from '../core'
import { findPath } from './find-path'
import { buildNavGraph } from './nav-graph'
import { findRoute } from './route'
import { door, houseState, splitHouse, splitWall } from './test-office'

const CLEARANCE = 2

function officeWith(house: HouseLayout): Office {
  return houseState(house).office
}

/** Every leg of `path` from `from` stays a body's radius (less half a unit) clear of the walls. */
function walkable(office: Office, from: Vec2, path: readonly Vec2[], radius: number): boolean {
  return path.every((point, index) => {
    const start = index === 0 ? from : (path[index - 1] ?? from)
    return office.wallRects().every((wall) => segmentRectDistance(start, point, wall) >= radius - 0.5)
  })
}

/** Where the path crosses the line x = 200 (the split wall), as y values. */
function crossings(from: Vec2, path: readonly Vec2[]): readonly number[] {
  return path.flatMap((point, index) => {
    const start = index === 0 ? from : (path[index - 1] ?? from)
    if ((start.x - 200) * (point.x - 200) > 0 || start.x === point.x) return []
    const t = (200 - start.x) / (point.x - start.x)
    return [start.y + (point.y - start.y) * t]
  })
}

describe('findRoute', () => {
  it('goes straight when nothing is in the way', () => {
    const office = officeWith(splitHouse())
    expect(findRoute(office, { x: 50, y: 50 }, { x: 150, y: 250 }, 10, 'walls', CLEARANCE)).toEqual([
      { x: 150, y: 250 },
    ])
  })

  it('goes through the door to reach the other side of a wall, clear of the posts', () => {
    const office = officeWith(splitHouse())
    const from = { x: 100, y: 40 }
    const goal = { x: 300, y: 40 }
    const path = findRoute(office, from, goal, 26, 'walls', CLEARANCE)
    expect(path).not.toBeNull()
    if (path === null) return
    expect(path.at(-1)).toEqual(goal)
    expect(walkable(office, from, path, 26)).toBe(true)
    // The door is clear from y 125 to 195 (posts reach 5 into the 120..200 gap).
    for (const y of crossings(from, path)) {
      expect(y).toBeGreaterThanOrEqual(125 + 26 - 0.5)
      expect(y).toBeLessThanOrEqual(195 - 26 + 0.5)
    }
  })

  it('finds no route through a wall without a door', () => {
    const office = officeWith(splitHouse([]))
    expect(findRoute(office, { x: 100, y: 40 }, { x: 300, y: 40 }, 6, 'walls', CLEARANCE)).toBeNull()
  })

  it('finds no route through a door narrower than the body, but one for a body that fits', () => {
    // Gap 120..160: 30 clear between the posts.
    const office = officeWith(splitHouse([door(120, 160)]))
    const from = { x: 100, y: 40 }
    const goal = { x: 300, y: 40 }
    expect(findRoute(office, from, goal, 16, 'walls', CLEARANCE)).toBeNull()
    const small = findRoute(office, from, goal, 10, 'walls', CLEARANCE)
    expect(small).not.toBeNull()
    if (small !== null) expect(walkable(office, from, small, 10)).toBe(true)
  })

  it('takes the other door when one is blocked from behind', () => {
    // Doors at y 20..100 and 200..280; a wall at x 240 closes off the right side of the first.
    const house: HouseLayout = {
      walls: [splitWall(), { axis: 'horizontal', at: 120, from: 200, to: 400, thickness: 8 }],
      railings: [],
      openings: [door(20, 100), door(200, 280)],
    }
    const office = officeWith(house)
    const from = { x: 100, y: 60 }
    const goal = { x: 300, y: 200 }
    const path = findRoute(office, from, goal, 10, 'walls', CLEARANCE)
    expect(path).not.toBeNull()
    if (path === null) return
    expect(walkable(office, from, path, 10)).toBe(true)
    const crossed = crossings(from, path)
    expect(crossed).toHaveLength(1)
    expect(crossed[0]).toBeGreaterThan(200)
  })

  it('moves a goal inside a wall out to where the body fits', () => {
    const office = officeWith(splitHouse())
    // On the wall line: the nearest spot is against the wall face (195) on the near side.
    const path = findRoute(office, { x: 100, y: 40 }, { x: 200, y: 40 }, 10, 'walls', CLEARANCE)
    expect(path).toEqual([{ x: 185, y: 40 }])
    const across = findRoute(office, { x: 300, y: 260 }, { x: 201, y: 40 }, 10, 'walls', CLEARANCE)
    expect(across).not.toBeNull()
    const end = across?.at(-1)
    expect(end === undefined ? false : office.isClear(end, 10)).toBe(true)
  })

  it('goes around the drum kit only for the player', () => {
    const office = officeWith(EMPTY_HOUSE)
    // The drum kit is at x 20..60, y 200..230.
    const from = { x: 40, y: 180 }
    const goal = { x: 40, y: 260 }
    expect(findRoute(office, from, goal, 10, 'walls', CLEARANCE)).toEqual([goal])
    const around = findRoute(office, from, goal, 10, 'walls-and-drum-kit', CLEARANCE)
    expect(around?.length).toBeGreaterThan(1)
  })

  it('is deterministic and the same with a freshly built graph', () => {
    const office = officeWith(splitHouse())
    const from = { x: 100, y: 40 }
    const goal = { x: 300, y: 280 }
    const first = findRoute(office, from, goal, 13, 'walls', CLEARANCE)
    const again = findRoute(office, from, goal, 13, 'walls', CLEARANCE)
    const fresh = findPath(buildNavGraph(office.wallRects(), office.bounds, 13, CLEARANCE), from, goal)
    expect(again).toEqual(first)
    expect(fresh).toEqual(first)
  })
})
