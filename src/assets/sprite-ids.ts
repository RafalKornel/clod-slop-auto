export const SPRITE_IDS = [
  'player-down',
  'player-up',
  'player-side',
  'clod-working',
  'clod-slacking',
  'clod-distracted',
  'clod-rate-limited',
  'troll',
] as const

/** Game logic refers to sprites by id only, never by pixel data. */
export type SpriteId = (typeof SPRITE_IDS)[number]
