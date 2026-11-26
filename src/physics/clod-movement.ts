import {
  distance,
  normalize,
  scale,
  subtract,
  type Clod,
  type GameState,
  type RandomSource,
  type Vec2,
} from '../core'
import { moveCircle } from './collision'
import type { PhysicsTuning } from './tuning'

/** The nearest threat (the player or a troll) within `radius` of `from`, or null. */
function nearestThreat(from: Vec2, state: GameState, radius: number): Vec2 | null {
  let best: Vec2 | null = null
  let bestDistance = Infinity
  const threats = [state.player.position, ...state.trolls.map((troll) => troll.position)]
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
 * straight away from the nearest one. Otherwise it roams slowly, picking a random
 * heading whenever its timer runs out. Walls stop it (it does not bounce), and it
 * ignores desks. Other activities pass through unchanged. Draws `random` only when
 * it picks a heading.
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
  let heading = activity.heading
  let secondsUntilTurn = activity.secondsUntilTurn
  let speed = tuning.roamSpeed
  let direction: Vec2
  if (threat === null) {
    secondsUntilTurn -= stepSeconds
    if (secondsUntilTurn <= 0) {
      heading = random() * Math.PI * 2
      const span = tuning.roamMaxSeconds - tuning.roamMinSeconds
      secondsUntilTurn = tuning.roamMinSeconds + random() * span
    }
    direction = { x: Math.cos(heading), y: Math.sin(heading) }
  } else {
    direction = normalize(subtract(activity.position, threat))
    heading = Math.atan2(direction.y, direction.x)
    speed = tuning.fleeSpeed
  }
  const position = moveCircle(
    activity.position,
    tuning.clodRadius,
    scale(direction, speed * stepSeconds),
    state.office.bounds,
    [],
    tuning.maxSubstepRadiusFraction,
  )
  return {
    ...clod,
    activity: { kind: 'fleeing', position, heading, secondsUntilTurn },
  }
}

/**
 * Walks a returning Clod straight back to its seat at `returnSpeed`, stopping
 * there. The game switches it back to work when it arrives. A Clod whose desk is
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
  const desk = state.office.desks.find((candidate) => candidate.id === clod.deskId)
  if (desk === undefined) return clod
  const remaining = distance(activity.position, desk.seat)
  const travel = Math.min(tuning.returnSpeed * stepSeconds, remaining)
  if (travel <= 0) return clod
  const delta = scale(normalize(subtract(desk.seat, activity.position)), travel)
  const position = moveCircle(
    activity.position,
    tuning.clodRadius,
    delta,
    state.office.bounds,
    [],
    tuning.maxSubstepRadiusFraction,
  )
  return { ...clod, activity: { kind: 'returning', position } }
}
