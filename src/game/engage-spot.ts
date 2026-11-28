import { length, subtract } from '../core'
import type { Enemy, Office, Vec2 } from '../core'

/** Turns tried on each side of the enemy's own spot, this far apart, up to half a circle. */
const TURN_STEP = Math.PI / 8
const TURNS_PER_SIDE = 8

/**
 * Where `enemy` stands to spam a Clod at `clodAt`: its own `engagePoint` when the enemy's body fits
 * there and no wall stands between the spot and the Clod. Otherwise the same distance from the
 * Clod, turned around it step by step (first towards larger angles, then smaller) to the nearest
 * such spot, so the enemy never spams through a wall and never walks to a spot it cannot reach.
 * With no such spot at all, the enemy's own spot.
 */
export function engageSpot(enemy: Enemy, clodAt: Vec2, spamDistance: number, office: Office): Vec2 {
  const usable = (spot: Vec2): boolean => office.isClear(spot, enemy.radius) && !office.wallBetween(clodAt, spot)
  const preferred = enemy.engagePoint(clodAt, spamDistance)
  if (usable(preferred)) return preferred
  const offset = subtract(preferred, clodAt)
  const reach = length(offset)
  if (reach === 0) return preferred
  const angle = Math.atan2(offset.y, offset.x)
  for (let turn = 1; turn <= TURNS_PER_SIDE; turn += 1) {
    for (const side of [1, -1]) {
      const turned = angle + side * turn * TURN_STEP
      const spot = { x: clodAt.x + reach * Math.cos(turned), y: clodAt.y + reach * Math.sin(turned) }
      if (usable(spot)) return spot
    }
  }
  return preferred
}
