import type { MaestroDesk } from '../core'
import type { DrawCommand } from './draw-command'
import { dropShadow } from './drop-shadow'

/** The Maestro's desk: its sprite (terminal, metronome, sheet music) filling the desk bounds, with its drop shadow. */
export function maestroDeskCommands(desk: MaestroDesk): readonly DrawCommand[] {
  return [
    dropShadow('maestro-desk', desk.bounds),
    { kind: 'sprite', sprite: 'maestro-desk', bounds: desk.bounds, flipX: false, alpha: 1 },
  ]
}
