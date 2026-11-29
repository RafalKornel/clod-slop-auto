import { clamp } from '../core'
import type { Entrance, Vec2 } from '../core'

/** Where a visitor of `radius` stands at `entrance`: on its spot, kept inside its area. */
export function entranceSpot({ at, area }: Entrance, radius: number): Vec2 {
  return {
    x: clamp(at.x, area.x + radius, area.x + area.width - radius),
    y: clamp(at.y, area.y + radius, area.y + area.height - radius),
  }
}
