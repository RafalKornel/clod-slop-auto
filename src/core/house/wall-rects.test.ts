import { describe, expect, it } from 'vitest'
import { APARTMENT_HOUSE } from './apartment-house'
import type { HouseLayout } from './house'
import { wallRects } from './wall-rects'

const HOUSE: HouseLayout = {
  walls: [{ axis: 'vertical', at: 200, from: 0, to: 300, thickness: 8 }],
  railings: [{ axis: 'horizontal', at: 450, from: 0, to: 200, thickness: 18 }],
  openings: [
    { axis: 'vertical', at: 200, from: 120, to: 200, look: { kind: 'stairs', down: 1 } },
    { axis: 'horizontal', at: 450, from: 80, to: 160, look: { kind: 'stairs', down: 1 } },
  ],
}

describe('wallRects', () => {
  it('blocks each wall piece with its post caps, and each railing piece by its band', () => {
    expect(wallRects(HOUSE)).toEqual([
      { x: 195, y: -5, width: 10, height: 130 },
      { x: 195, y: 195, width: 10, height: 110 },
      { x: 0, y: 441, width: 80, height: 18 },
      { x: 160, y: 441, width: 40, height: 18 },
    ])
  })

  it('leaves every apartment door wide enough for the largest troll (radius 26)', () => {
    const rects = wallRects(APARTMENT_HOUSE)
    for (const door of APARTMENT_HOUSE.openings) {
      const middle = (door.from + door.to) / 2
      const centre = door.axis === 'horizontal' ? { x: middle, y: door.at } : { x: door.at, y: middle }
      const nearest = Math.min(
        ...rects.map((rect) =>
          Math.hypot(
            Math.max(rect.x - centre.x, 0, centre.x - rect.x - rect.width),
            Math.max(rect.y - centre.y, 0, centre.y - rect.y - rect.height),
          ),
        ),
      )
      expect(door.to - door.from).toBeGreaterThan(48)
      expect(nearest).toBeGreaterThan(26)
    }
  })
})
