import { scale, type GameState, type RandomSource, type Vec2 } from '../core'
import { moveCircle } from './collision'
import type { PhysicsTuning } from './tuning'

/** Where a roaming body is, which way it heads, and when it next turns. */
export type RoamState = {
  readonly position: Vec2
  readonly heading: number
  readonly secondsUntilTurn: number
}

/**
 * Moves a roaming body (a fleeing Clod or a troll with no Clod) one step at
 * `roamSpeed`, in its heading. When its timer runs out it picks a random heading
 * and a new time to turn. Walls and railings stop it (it does not bounce, and slides along
 * them); it is pinned against one at most until its next turn. Draws `random` only when it
 * picks a heading: first the heading, then the time.
 */
export function roamStep(
  from: RoamState,
  radius: number,
  stepSeconds: number,
  state: GameState,
  random: RandomSource,
  tuning: PhysicsTuning,
): RoamState {
  let { heading, secondsUntilTurn } = from
  secondsUntilTurn -= stepSeconds
  if (secondsUntilTurn <= 0) {
    heading = random() * Math.PI * 2
    const span = tuning.roamMaxSeconds - tuning.roamMinSeconds
    secondsUntilTurn = tuning.roamMinSeconds + random() * span
  }
  const direction = { x: Math.cos(heading), y: Math.sin(heading) }
  const position = moveCircle(
    from.position,
    radius,
    scale(direction, tuning.roamSpeed * stepSeconds),
    state.office.bounds,
    state.office.wallRects(),
    tuning.maxSubstepRadiusFraction,
  )
  return { position, heading, secondsUntilTurn }
}
