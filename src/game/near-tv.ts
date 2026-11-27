import { DmcaAgent, closestPointInRect, distance } from '../core'
import type { GameState, Rect, Vec2 } from '../core'
import type { GameTuning } from './tuning'

/**
 * Whether `position` is near the TV: within `nearRadius` (inclusive) of the nearest point of its
 * bounds, the same measure as `core`'s `nearestInteractable`.
 */
export function isNearTv(position: Vec2, tv: Rect, nearRadius: number): boolean {
  return distance(position, closestPointInRect(tv, position)) <= nearRadius
}

/** Whether this DMCA agent is near the TV, so it blocks and steals progress. */
export function isAgentNearTv(state: GameState, agent: DmcaAgent, tuning: GameTuning): boolean {
  return isNearTv(agent.position, state.office.tv.bounds, tuning.dmca.nearRadius)
}

/** Whether at least one DMCA agent is near the TV. */
export function isAnyAgentNearTv(state: GameState, tuning: GameTuning): boolean {
  return state.enemies.some(
    (enemy) => enemy instanceof DmcaAgent && isAgentNearTv(state, enemy, tuning),
  )
}
