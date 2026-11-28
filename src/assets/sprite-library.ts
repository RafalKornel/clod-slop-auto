import { spriteRuns, spriteSize } from './pixel-sprite'
import type { PixelRun, SpriteSize } from './pixel-sprite'
import { SPRITE_DATA } from './sprite-data'
import type { SpriteId } from './sprite-ids'

export type SpriteImage = {
  readonly size: SpriteSize
  readonly runs: readonly PixelRun[]
}

const LIBRARY = new Map<SpriteId, SpriteImage>()

/**
 * Ready-to-draw pixel runs for a sprite, built on first use and then reused. The same object
 * comes back on every call, so renderers may cache per `SpriteImage` identity.
 */
export function getSpriteImage(id: SpriteId): SpriteImage {
  const cached = LIBRARY.get(id)
  if (cached !== undefined) return cached
  const sprite = SPRITE_DATA[id]
  const image: SpriteImage = { size: spriteSize(sprite), runs: spriteRuns(sprite) }
  LIBRARY.set(id, image)
  return image
}
