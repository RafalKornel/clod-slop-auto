import { distance, normalize, scale, subtract, type Office, type Vec2 } from '../core'
import { moveCircle } from './collision'
import { routeTo } from './route'
import type { PhysicsTuning } from './tuning'

/** A leg counts as blocked when the body covers less of it than this short of the full length. */
const BLOCKED_SHORTFALL = 1e-6

/**
 * Moves a body of `radius` up to `travel` towards `goal`, following the path around the walls
 * (`routeTo`) and turning at its corners within the same step, so it never overshoots the goal.
 * Every leg collides with the walls; a leg the body cannot finish ends the move.
 */
export function walkTowards(
  from: Vec2,
  goal: Vec2,
  radius: number,
  travel: number,
  office: Office,
  tuning: PhysicsTuning,
): Vec2 {
  const path = routeTo(office, from, goal, radius, 'walls', tuning.pathCornerClearance)
  const walls = office.wallRects()
  let position = from
  let left = travel
  for (const waypoint of path) {
    if (left <= 0) break
    const gap = distance(position, waypoint)
    if (gap === 0) continue
    const leg = Math.min(left, gap)
    const delta = scale(normalize(subtract(waypoint, position)), leg)
    const next = moveCircle(position, radius, delta, office.bounds, walls, tuning.maxSubstepRadiusFraction)
    const covered = distance(position, next)
    position = next
    left -= leg
    if (covered < leg - BLOCKED_SHORTFALL) break
  }
  return position
}
