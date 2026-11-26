import {
  distance,
  normalize,
  scale,
  subtract,
  type GameState,
  type System,
  type Troll,
} from '../core'
import { moveCircle, officeSolids } from './collision'
import { facingFor } from './facing'
import { moveIntent } from './move-intent'
import type { PhysicsTuning } from './tuning'

function moveTroll(
  troll: Troll,
  state: GameState,
  stepSeconds: number,
  tuning: PhysicsTuning,
): Troll {
  if (troll.activity.kind !== 'walking') return troll
  const { target } = troll.activity
  const remaining = distance(target, troll.position)
  if (remaining <= tuning.arrivalDistance) return troll
  const travel = Math.min(tuning.trollSpeed * stepSeconds, remaining)
  const delta = scale(normalize(subtract(target, troll.position)), travel)
  // No solids: trolls must be able to reach desks.
  const position = moveCircle(
    troll.position,
    troll.radius,
    delta,
    state.office.bounds,
    [],
    tuning.maxSubstepRadiusFraction,
  )
  return { ...troll, position }
}

/**
 * Moves the player from `move` actions (blocked by walls and desks) and walks
 * trolls toward their target. Trolls ignore desks, because they have to reach
 * them, but stay inside the office. Writes only the fields `System` allows.
 * Pass `DEFAULT_PHYSICS_TUNING` for the standard feel.
 */
export function createPhysicsSystem(tuning: PhysicsTuning): System {
  return (state, input) => {
    const intent = moveIntent(input.actions)
    const { player } = state
    const delta = scale(intent, tuning.playerSpeed * input.stepSeconds)
    const position = moveCircle(
      player.position,
      player.radius,
      delta,
      state.office.bounds,
      officeSolids(state.office),
      tuning.maxSubstepRadiusFraction,
    )
    const moving = intent.x !== 0 || intent.y !== 0
    const nextPlayer = {
      ...player,
      position,
      facing: facingFor(intent, player.facing),
      motion: moving ? ('walking' as const) : ('still' as const),
    }
    const trolls = state.trolls.map((troll) =>
      moveTroll(troll, state, input.stepSeconds, tuning),
    )
    return { state: { ...state, player: nextPlayer, trolls }, events: [] }
  }
}
