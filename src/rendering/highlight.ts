import { nearestInteractable } from '../core'
import type { GameState, Interactable } from '../core'
import type { DrawCommand } from './draw-command'
import { outlineCommands } from './outline'
import { COLORS, LOOK } from './palette'

/** The interactable that should glow, or null. Same pick as `game` and `ui` use. */
export function highlightedInteractable(state: GameState, range: number): Interactable | null {
  return nearestInteractable(state, range)
}

/** A pulsing outline around the nearest interactable. */
export function highlightCommands(
  state: GameState,
  range: number,
  timeSeconds: number,
): readonly DrawCommand[] {
  const target = highlightedInteractable(state, range)
  if (target === null) return []
  const pulse = Math.round(Math.abs(Math.sin(timeSeconds * 4)))
  return outlineCommands(target.bounds, 1 + pulse, LOOK.outlineThickness + 1, COLORS.highlight)
}
