import { distance, normalize, subtract } from '../../core'
import type { GameState, Vec2 } from '../../core'
import { DEFAULT_PHYSICS_TUNING, routeTo } from '../../physics'

/** A path corner closer than this is one the player already stands on: head for the next one. */
const ON_CORNER = 1

/**
 * The move direction (length 1, or 0 when there) that walks the player towards `goal`: along the
 * shortest path around the walls and the railings, through the doors.
 */
export function directionTo(state: GameState, goal: Vec2): Vec2 {
  const { player, office } = state
  const path = routeTo(office, player.position, goal, player.radius, DEFAULT_PHYSICS_TUNING.pathCornerClearance)
  const waypoint = path.find((point) => distance(point, player.position) > ON_CORNER) ?? goal
  return normalize(subtract(waypoint, player.position))
}
