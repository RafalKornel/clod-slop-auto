import { nearestInteractable } from '../core'
import type { GameState, Interactable } from '../core'
import type { DrawCommand } from './draw-command'
import { outlineCommands } from './outline'
import { COLORS, LOOK } from './palette'
import type { SpriteCommand } from './sprite-tint'

/** The interactable that should glow, or null. Same pick as `game` and `ui` use. */
export function highlightedInteractable(state: GameState, range: number): Interactable | null {
  return nearestInteractable(state, range)
}

/** The highlight's colour at `timeSeconds`: it pulses between the bright and the dim yellow. */
export function highlightColor(timeSeconds: number): string {
  return highlightPulse(timeSeconds) === 1 ? COLORS.highlight : COLORS.highlightDim
}

function highlightPulse(timeSeconds: number): number {
  return Math.round(Math.abs(Math.sin(timeSeconds * 4)))
}

/**
 * The highlight ring around a sprite, drawn right after that sprite so it moves with it. Empty
 * when `glow` is null (the sprite is not the highlighted one).
 */
export function glowCommands(sprite: SpriteCommand, glow: string | null): readonly DrawCommand[] {
  if (glow === null) return []
  return [{ kind: 'sprite-outline', sprite: sprite.sprite, bounds: sprite.bounds, flipX: sprite.flipX, color: glow }]
}

/**
 * The pulsing box around the nearest interactable, for the ones drawn in code with no sprite to
 * follow (the desk spot and the TV). Interactables with a sprite get their ring from the sprite's
 * own draw commands instead. Empty when the target has a sprite or nothing is in range.
 */
export function boxHighlightCommands(target: Interactable | null, timeSeconds: number): readonly DrawCommand[] {
  if (target === null) return []
  if (target.kind !== 'desk-spot' && target.kind !== 'tv') return []
  const pulse = highlightPulse(timeSeconds)
  return outlineCommands(target.bounds, 1 + pulse, LOOK.outlineThickness + 1, highlightColor(timeSeconds))
}
