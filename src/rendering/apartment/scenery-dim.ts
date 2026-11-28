import type { DrawCommand } from '../draw-command'
import { APARTMENT_COLORS } from './apartment-colors'

/**
 * Follows each piece of scenery with a shade of the same shape, so the scenery draws darker than
 * the interactable things drawn after it. A sprite gets a shade of its own opaque pixels (a
 * silhouette), so transparent pixels around it stay untouched. Drop shadows are left as they are.
 */
export function dimmedScenery(commands: readonly DrawCommand[]): readonly DrawCommand[] {
  return commands.flatMap((command): readonly DrawCommand[] => {
    const shade = APARTMENT_COLORS.sceneryShade
    switch (command.kind) {
      case 'rect':
        return [command, { kind: 'rect', bounds: command.bounds, color: shade }]
      case 'sprite':
        return [command, { kind: 'sprite-shadow', sprite: command.sprite, bounds: command.bounds, color: shade }]
      case 'sprite-part':
        // Parts of a sprite are always opaque, so a flat shade covers exactly the part.
        return [command, { kind: 'rect', bounds: command.bounds, color: shade }]
      default:
        return [command]
    }
  })
}
