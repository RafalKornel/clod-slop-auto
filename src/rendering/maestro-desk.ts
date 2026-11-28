import type { MaestroDesk } from '../core'
import type { DrawCommand } from './draw-command'

/** The Maestro's desk: its sprite (terminal, metronome, sheet music) filling the desk bounds. */
export function maestroDeskCommands(desk: MaestroDesk): readonly DrawCommand[] {
  return [{ kind: 'sprite', sprite: 'maestro-desk', bounds: desk.bounds, flipX: false, alpha: 1 }]
}
