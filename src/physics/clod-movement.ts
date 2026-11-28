import {
  distance,
  normalize,
  subtract,
  type Clod,
  type GameState,
  type RandomSource,
  type Vec2,
} from '../core'
import { fleeStep } from './flee-step'
import { roamStep } from './roam'
import type { PhysicsTuning } from './tuning'
import { walkTowards } from './walk-towards'

/** The nearest threat (the player or an enemy) within `radius` of `from`, or null. */
function nearestThreat(from: Vec2, state: GameState, radius: number): Vec2 | null {
  let best: Vec2 | null = null
  let bestDistance = Infinity
  const threats = [state.player.position, ...state.enemies.map((enemy) => enemy.position)]
  for (const threat of threats) {
    const gap = distance(from, threat)
    if (gap > 0 && gap <= radius && gap < bestDistance) {
      best = threat
      bestDistance = gap
    }
  }
  return best
}

/**
 * Moves one fleeing Clod by a step. With a threat within the flee radius it runs
 * away from the nearest one (turning aside along a wall it would be pinned against, see
 * `fleeStep`). Otherwise it roams slowly (see `roamStep`). Walls stop it (it does not
 * bounce), and it ignores desks. Other activities pass through unchanged.
 */
export function moveFleeingClod(
  clod: Clod,
  state: GameState,
  stepSeconds: number,
  random: RandomSource,
  tuning: PhysicsTuning,
): Clod {
  const { activity } = clod
  if (activity.kind !== 'fleeing') return clod
  const threat = nearestThreat(activity.position, state, tuning.fleeRadius)
  if (threat === null) {
    const roamed = roamStep(activity, tuning.clodRadius, stepSeconds, state, random, tuning)
    return clod.fleeTo(roamed.position, roamed.heading, roamed.secondsUntilTurn)
  }
  const direction = normalize(subtract(activity.position, threat))
  const heading = Math.atan2(direction.y, direction.x)
  const position = fleeStep(activity.position, direction, tuning.fleeSpeed * stepSeconds, state.office, tuning)
  return clod.fleeTo(position, heading, activity.secondsUntilTurn)
}

/**
 * Walks a returning Clod back to its seat at `returnSpeed`, along the path around the walls,
 * stopping there. The game switches it back to work when it arrives. A Clod whose desk is
 * gone, or that is not returning, passes through unchanged.
 */
export function walkBackClod(
  clod: Clod,
  state: GameState,
  stepSeconds: number,
  tuning: PhysicsTuning,
): Clod {
  const { activity } = clod
  if (activity.kind !== 'returning') return clod
  const seat = state.office.seatOf(clod)
  if (seat === null) return clod
  if (distance(activity.position, seat) <= 0) return clod
  const position = walkTowards(
    activity.position,
    seat,
    tuning.clodRadius,
    tuning.returnSpeed * stepSeconds,
    state.office,
    tuning,
  )
  return clod.walkBackTo(position)
}
