import type { DrawCommand } from './draw-command'

export type SpriteCommand = Extract<DrawCommand, { readonly kind: 'sprite' }>

/**
 * A see-through coat of `color` over `sprite`, following its shape. Draw it right after the
 * sprite. Nothing when `alpha` is 0 or below.
 */
export function spriteTintCommands(sprite: SpriteCommand, color: string, alpha: number): readonly DrawCommand[] {
  if (alpha <= 0) return []
  const { bounds, flipX } = sprite
  return [{ kind: 'sprite-tint', sprite: sprite.sprite, bounds, flipX, color, alpha }]
}
