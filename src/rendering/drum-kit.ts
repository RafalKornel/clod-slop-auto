import type { DrumKit } from '../core'
import type { DrawCommand } from './draw-command'
import { dropShadow } from './drop-shadow'
import { glowCommands } from './highlight'
import type { SpriteCommand } from './sprite-tint'

/**
 * The drum kit seen from above: its sprite filling the kit's bounds, with its drop shadow. `glow`
 * is the highlight colour when the kit is the highlighted interactable, else null.
 */
export function drumKitCommands(kit: DrumKit, glow: string | null): readonly DrawCommand[] {
  const sprite: SpriteCommand = { kind: 'sprite', sprite: 'drum-kit', bounds: kit.bounds, flipX: false, alpha: 1 }
  return [dropShadow('drum-kit', kit.bounds), sprite, ...glowCommands(sprite, glow)]
}
