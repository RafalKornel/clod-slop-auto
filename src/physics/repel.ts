import {
  add,
  distance,
  length,
  normalize,
  scale,
  subtract,
  type GameState,
  type Player,
  type Vec2,
} from '../core'
import { moveCircle } from './collision'
import type { PhysicsTuning } from './tuning'

/** The direction a push goes in: away from the enemy. Straight down when the player is on its centre. */
function pushDirection(from: Vec2, at: Vec2): Vec2 {
  if (distance(from, at) === 0) return { x: 0, y: 1 }
  return normalize(subtract(at, from))
}

/** Where the player is after one step of its push, and whether the push goes on. */
export type RepelStep = {
  readonly position: Vec2
  /** The push still in progress, or `none` once the player has arrived or been stopped. */
  readonly repel: Player['repel']
}

/**
 * One step of the slide a push gives the player (see `Player.repel`): it moves
 * towards the push's goal at `repelSpeed`, stopped by walls, the Maestro's
 * desk and the drum kit. The push ends (`none`) when the player reaches the goal
 * or cannot move any further.
 */
export function repelStep(
  player: Player,
  state: GameState,
  stepSeconds: number,
  tuning: PhysicsTuning,
): RepelStep {
  const { repel } = player
  if (repel.kind === 'none') return { position: player.position, repel }
  const goal = add(repel.from, scale(pushDirection(repel.from, player.position), repel.distance))
  const toGo = subtract(goal, player.position)
  const remaining = length(toGo)
  const travel = Math.min(tuning.repelSpeed * stepSeconds, remaining)
  const delta = remaining === 0 ? { x: 0, y: 0 } : scale(normalize(toGo), travel)
  const position = moveCircle(
    player.position,
    player.radius,
    delta,
    state.office.bounds,
    state.office.solidRects(),
    tuning.maxSubstepRadiusFraction,
  )
  const blocked = distance(position, player.position) < travel - 1e-9
  const arrived = travel >= remaining
  return { position, repel: blocked || arrived ? { kind: 'none' } : repel }
}
