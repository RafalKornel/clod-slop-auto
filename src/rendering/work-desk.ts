import { ANIMATIONS } from '../assets'
import type { Desk } from '../core'
import { animationFrame } from './animation-frame'
import type { DrawCommand } from './draw-command'
import { dropShadow } from './drop-shadow'

/** A Clod's desk: the animated home desk (flickering monitor) filling the desk bounds, with its drop shadow. */
export function workDeskCommands(desk: Desk, timeSeconds: number): readonly DrawCommand[] {
  // Each desk flickers at its own phase, so a full office does not blink in step.
  const phaseSeconds = ((desk.bounds.x + desk.bounds.y) % 89) / 89
  const sprite = animationFrame(ANIMATIONS['work-desk'], timeSeconds, phaseSeconds)
  return [
    dropShadow(sprite, desk.bounds),
    {
      kind: 'sprite',
      sprite,
      bounds: desk.bounds,
      flipX: false,
      alpha: 1,
    },
  ]
}
