import { ANIMATIONS, getSpriteImage } from '../../assets'
import type { SpriteId } from '../../assets'
import type { Vec2 } from '../../core'
import { animationFrame } from '../animation-frame'
import type { DrawCommand } from '../draw-command'
import { dropShadow } from '../drop-shadow'
import type { FurnitureLook, Placement } from './furniture'

/** The sprite of a look at this moment; `phaseSeconds` keeps copies of one animation out of step. */
export function lookSprite(look: FurnitureLook, timeSeconds: number, phaseSeconds: number): SpriteId {
  switch (look.kind) {
    case 'still':
      return look.sprite
    case 'animated':
      return animationFrame(ANIMATIONS[look.animation], timeSeconds, phaseSeconds)
  }
}

/** A sprite at its own size (one world unit per pixel) with its top-left corner at `at`. */
export function spriteAt(sprite: SpriteId, at: Vec2, alpha: number): Extract<DrawCommand, { kind: 'sprite' }> {
  const { width, height } = getSpriteImage(sprite).size
  return { kind: 'sprite', sprite, bounds: { x: at.x, y: at.y, width, height }, flipX: false, alpha }
}

/** One piece of furniture; animated pieces get a phase from their position. */
export function placementCommand(placement: Placement, timeSeconds: number): DrawCommand {
  const phaseSeconds = ((placement.x + placement.y) % 97) / 97
  return spriteAt(lookSprite(placement.look, timeSeconds, phaseSeconds), placement, 1)
}

/** One piece of furniture standing on the floor: its drop shadow, then the piece. */
export function standingPieceCommands(placement: Placement, timeSeconds: number): readonly DrawCommand[] {
  const piece = placementCommand(placement, timeSeconds)
  if (piece.kind !== 'sprite') return [piece]
  return [dropShadow(piece.sprite, piece.bounds), piece]
}
