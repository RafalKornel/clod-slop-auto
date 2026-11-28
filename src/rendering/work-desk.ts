import { ANIMATIONS } from '../assets'
import type { Desk } from '../core'
import { animationFrame } from './animation-frame'
import type { DrawCommand } from './draw-command'

/** A Clod's desk: the animated home desk (flickering monitor) filling the desk bounds. */
export function workDeskCommands(desk: Desk, timeSeconds: number): readonly DrawCommand[] {
  // Each desk flickers at its own phase, so a full office does not blink in step.
  const phaseSeconds = ((desk.bounds.x + desk.bounds.y) % 89) / 89
  return [
    {
      kind: 'sprite',
      sprite: animationFrame(ANIMATIONS['work-desk'], timeSeconds, phaseSeconds),
      bounds: desk.bounds,
      flipX: false,
      alpha: 1,
    },
  ]
}
