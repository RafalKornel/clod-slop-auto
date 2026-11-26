import { closestPointInRect, distance, nearestInteractable, offerFor } from '../core'
import type { GameAction, GameState, Rect } from '../core'

/**
 * Whether the player's centre is within `range` of the nearest point of
 * `bounds` (inclusive). Same semantics as `core`'s `nearestInteractable`, so
 * `ui` prompts and `game` purchases agree.
 */
export function withinRange(state: GameState, bounds: Rect, range: number): boolean {
  const player = state.player.position
  return distance(player, closestPointInRect(bounds, player)) <= range
}

/**
 * What `interact` does right now: the action offered by the nearest
 * interactable, or null when nothing is in range or it is only viewable (TV).
 */
export function resolveInteract(state: GameState, range: number): GameAction | null {
  const nearest = nearestInteractable(state, range)
  if (nearest === null) return null
  const offer = offerFor(nearest)
  return offer.kind === 'action' ? offer.action : null
}
