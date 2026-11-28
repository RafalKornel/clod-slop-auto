import { add, length, scale, subtract, type Enemy, type GameState, type Vec2 } from '../core'
import { moveCircle } from './collision'
import type { PhysicsTuning } from './tuning'

/** Ease-out: fast at the start of a push, slowing to a stop at its end. */
function easeOut(progress: number): number {
  return 1 - (1 - progress) * (1 - progress)
}

/**
 * One step of an enemy's whip push (see `EnemyPush`). It eases from its origin towards the push's
 * goal and is stopped by walls (walls and railings only; enemies do not block each other). The
 * push ends when its duration is up or the enemy cannot move any further. An enemy without a push
 * is returned as it is.
 */
export function pushStep(
  enemy: Enemy,
  state: GameState,
  stepSeconds: number,
  tuning: PhysicsTuning,
): Enemy {
  const { push } = enemy
  if (push.kind === 'none') return enemy
  const elapsed = push.elapsed + stepSeconds
  const progress = Math.min(1, elapsed / push.duration)
  const goal: Vec2 = add(push.origin, scale(push.direction, push.distance * easeOut(progress)))
  const delta = subtract(goal, enemy.position)
  const position = moveCircle(
    enemy.position,
    enemy.radius,
    delta,
    state.office.bounds,
    state.office.wallRects(),
    tuning.maxSubstepRadiusFraction,
  )
  const blocked = length(subtract(position, enemy.position)) < length(delta) - 1e-9
  const finished = progress >= 1
  const next = blocked || finished ? { kind: 'none' as const } : { ...push, elapsed }
  return enemy.movedTo(position).withPush(next)
}
