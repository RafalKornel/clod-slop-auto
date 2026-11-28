import { SPRITE_DATA } from './sprite-data'

/**
 * Game logic refers to sprites by id only, never by pixel data. The ids are the keys of
 * `SPRITE_DATA`, so a typo in an id fails to compile.
 */
export type SpriteId = keyof typeof SPRITE_DATA

function isSpriteId(key: string): key is SpriteId {
  return key in SPRITE_DATA
}

/** Every registered sprite id, in `SPRITE_DATA` order. */
export const SPRITE_IDS: readonly SpriteId[] = Object.keys(SPRITE_DATA).filter(isSpriteId)
