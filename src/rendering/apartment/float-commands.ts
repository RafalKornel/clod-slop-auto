import { getSpriteImage } from '../../assets'
import type { DrawCommand } from '../draw-command'
import { dropShadow } from '../drop-shadow'
import { boatMotion } from './float-motion'
import { lookSprite, spriteAt } from './furniture-commands'
import type { Placement } from './furniture'
import { dimmedScenery } from './scenery-dim'

/**
 * A floating piece (the boat) at this moment, dimmed as scenery: its drop shadow stays still on
 * the water, and the piece bobs and tilts about its own middle.
 */
export function floatingCommands(placement: Placement, timeSeconds: number): readonly DrawCommand[] {
  const sprite = lookSprite(placement.look, timeSeconds, 0)
  const { width, height } = getSpriteImage(sprite).size
  const { bob, angle } = boatMotion(timeSeconds)
  const at = { x: placement.x, y: placement.y + bob }
  return [
    dropShadow(sprite, { x: placement.x, y: placement.y, width, height }),
    {
      kind: 'rotated',
      pivot: { x: at.x + width / 2, y: at.y + height / 2 },
      angle,
      commands: dimmedScenery([spriteAt(sprite, at, 1)]),
    },
  ]
}
