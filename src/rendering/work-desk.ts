import { ANIMATIONS } from '../assets'
import type { Desk } from '../core'
import { animationFrame } from './animation-frame'
import type { DrawCommand } from './draw-command'
import { dropShadow } from './drop-shadow'
import { glowCommands } from './highlight'
import type { SpriteCommand } from './sprite-tint'

/**
 * A Clod's desk: the animated home desk (flickering monitor) filling the desk bounds, with its drop
 * shadow. `glow` is the highlight colour when the empty desk is the highlighted one, else null.
 */
export function workDeskCommands(desk: Desk, timeSeconds: number, glow: string | null): readonly DrawCommand[] {
  // Each desk flickers at its own phase, so a full office does not blink in step.
  const phaseSeconds = ((desk.bounds.x + desk.bounds.y) % 89) / 89
  const sprite: SpriteCommand = {
    kind: 'sprite',
    sprite: animationFrame(ANIMATIONS['work-desk'], timeSeconds, phaseSeconds),
    bounds: desk.bounds,
    flipX: false,
    alpha: 1,
  }
  return [dropShadow(sprite.sprite, desk.bounds), sprite, ...glowCommands(sprite, glow)]
}
