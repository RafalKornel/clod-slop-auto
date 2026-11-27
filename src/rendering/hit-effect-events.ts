import type { ClodId, EnemyId, GameEvent, GameState, Vec2 } from '../core'
import { normalize, subtract, ZERO } from '../core'
import type { HitEffect } from './hit-effect'

/** Where an enemy is: the current state first, then `previous` (an enemy removed this step is gone from `current`). */
function enemyPosition(enemyId: EnemyId, previous: GameState, current: GameState): Vec2 | null {
  const enemy = current.enemyById(enemyId) ?? previous.enemyById(enemyId)
  return enemy === null ? null : enemy.position
}

/** Where a Clod is in the office: the current state first, then `previous`. */
function clodPosition(clodId: ClodId, previous: GameState, current: GameState): Vec2 | null {
  const clod = current.clodById(clodId)
  if (clod !== null) return current.office.positionOf(clod)
  const earlier = previous.clodById(clodId)
  return earlier === null ? null : previous.office.positionOf(earlier)
}

/** Unit direction from `from` to `to`. Zero when either point is unknown or they coincide. */
function directionBetween(from: Vec2 | null, to: Vec2 | null): Vec2 {
  if (from === null || to === null) return ZERO
  return normalize(subtract(to, from))
}

/**
 * Hit effects for one step's events. `clod-drained` (a hit on a Clod) and `player-repelled`
 * (a troll pushing the player) each start one. A hit still counts when its direction
 * cannot be worked out: the effect then has a zero direction and no lunge.
 */
export function hitEffectsForEvents(
  events: readonly GameEvent[],
  previous: GameState,
  current: GameState,
  nowSeconds: number,
): readonly HitEffect[] {
  const effects: HitEffect[] = []
  for (const event of events) {
    switch (event.kind) {
      case 'clod-drained': {
        const enemy = enemyPosition(event.enemyId, previous, current)
        const clod = clodPosition(event.clodId, previous, current)
        effects.push({
          enemyId: event.enemyId,
          target: { kind: 'clod', clodId: event.clodId },
          direction: directionBetween(enemy, clod),
          startedAt: nowSeconds,
        })
        break
      }
      case 'player-repelled': {
        const enemy = enemyPosition(event.enemyId, previous, current)
        effects.push({
          enemyId: event.enemyId,
          target: { kind: 'player' },
          direction: directionBetween(enemy, previous.player.position),
          startedAt: nowSeconds,
        })
        break
      }
      default:
        break
    }
  }
  return effects
}
