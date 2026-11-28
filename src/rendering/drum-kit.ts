import type { DrumKit } from '../core'
import type { DrawCommand } from './draw-command'

/** The drum kit seen from above: its sprite filling the kit's bounds. */
export function drumKitCommands(kit: DrumKit): readonly DrawCommand[] {
  return [{ kind: 'sprite', sprite: 'drum-kit', bounds: kit.bounds, flipX: false, alpha: 1 }]
}
