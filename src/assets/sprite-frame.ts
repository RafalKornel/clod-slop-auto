import type { PixelSprite } from './pixel-sprite'

/**
 * One frame of an animation exported as `readonly PixelSprite[]`, for registering it in
 * `SPRITE_DATA`. Throws when the index is out of range: a mistake in our own data.
 */
export function spriteFrame(frames: readonly PixelSprite[], index: number): PixelSprite {
  const sprite = frames[index]
  if (sprite === undefined) {
    throw new Error(`Animation has ${frames.length} frames, no frame ${index}`)
  }
  return sprite
}
