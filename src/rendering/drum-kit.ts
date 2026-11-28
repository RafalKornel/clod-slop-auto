import type { DrumKit } from '../core'
import type { DrawCommand } from './draw-command'
import { dropShadow } from './drop-shadow'

/** The drum kit seen from above: its sprite filling the kit's bounds, with its drop shadow. */
export function drumKitCommands(kit: DrumKit): readonly DrawCommand[] {
  return [
    dropShadow('drum-kit', kit.bounds),
    { kind: 'sprite', sprite: 'drum-kit', bounds: kit.bounds, flipX: false, alpha: 1 },
  ]
}
