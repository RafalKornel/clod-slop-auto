import { spriteRuns, spriteSize } from './pixel-sprite'
import type { PixelRun, SpriteSize } from './pixel-sprite'
import { SPRITE_DATA } from './sprite-data'
import type { SpriteId } from './sprite-ids'

export type SpriteImage = {
  readonly size: SpriteSize
  readonly runs: readonly PixelRun[]
}

function buildImage(id: SpriteId): SpriteImage {
  const sprite = SPRITE_DATA[id]
  return { size: spriteSize(sprite), runs: spriteRuns(sprite) }
}

const LIBRARY: Readonly<Record<SpriteId, SpriteImage>> = {
  'player-down': buildImage('player-down'),
  'player-up': buildImage('player-up'),
  'player-side': buildImage('player-side'),
  'clod-working': buildImage('clod-working'),
  'clod-slacking': buildImage('clod-slacking'),
  'clod-rate-limited': buildImage('clod-rate-limited'),
  troll: buildImage('troll'),
  'troll-huge': buildImage('troll-huge'),
  'dmca-agent': buildImage('dmca-agent'),
  'subagent-haiku': buildImage('subagent-haiku'),
  'subagent-sonnet': buildImage('subagent-sonnet'),
  'subagent-fable': buildImage('subagent-fable'),
}

/** Ready-to-draw pixel runs for a sprite. Built once at module load. */
export function getSpriteImage(id: SpriteId): SpriteImage {
  return LIBRARY[id]
}
