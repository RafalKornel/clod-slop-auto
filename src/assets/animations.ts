import type { SpriteId } from './sprite-ids'

/** A looping animation: its frames are ordinary sprite ids, shown in order at `fps`. */
export type SpriteAnimation = {
  readonly frames: readonly [SpriteId, ...SpriteId[]]
  /** Frames per second; about 4 for idle loops, 8 for busy ones. */
  readonly fps: number
}

/**
 * Every animation by id. To add one, register each frame in `SPRITE_DATA` first
 * (`'jayson-idle-0': spriteFrame(JAYSON_IDLE, 0)`, ...), then add an entry here:
 *
 *   'jayson-idle': { frames: ['jayson-idle-0', 'jayson-idle-1'], fps: 4 },
 *
 * Draw it with `animationFrame(ANIMATIONS['jayson-idle'], time, phase)` from `rendering`, which
 * picks the `SpriteId` for a sprite draw command.
 */
export const ANIMATION_DATA = {
  'ceiling-fan': { frames: ['ceiling-fan-0', 'ceiling-fan-1'], fps: 8 },
  'fan-standing': { frames: ['fan-standing-0', 'fan-standing-1'], fps: 8 },
  washer: { frames: ['washer-0', 'washer-1'], fps: 4 },
  grill: { frames: ['grill-0', 'grill-1'], fps: 4 },
  'work-desk': { frames: ['work-desk-0', 'work-desk-1'], fps: 4 },
  'server-rack': { frames: ['server-rack-0', 'server-rack-1'], fps: 4 },
  'jayson-idle': { frames: ['jayson-idle-0', 'jayson-idle-1', 'jayson-idle-2', 'jayson-idle-3'], fps: 4 },
  'maestro-down-idle': { frames: ['maestro-down-idle-0', 'maestro-down-idle-1'], fps: 2 },
  'maestro-down-walk': {
    frames: ['maestro-down-walk-0', 'maestro-down-walk-1', 'maestro-down-walk-2', 'maestro-down-walk-3'],
    fps: 8,
  },
  'maestro-up-idle': { frames: ['maestro-up-idle-0', 'maestro-up-idle-1'], fps: 2 },
  'maestro-up-walk': {
    frames: ['maestro-up-walk-0', 'maestro-up-walk-1', 'maestro-up-walk-2', 'maestro-up-walk-3'],
    fps: 8,
  },
  'maestro-side-idle': { frames: ['maestro-side-idle-0', 'maestro-side-idle-1'], fps: 2 },
  'maestro-side-walk': {
    frames: ['maestro-side-walk-0', 'maestro-side-walk-1', 'maestro-side-walk-2', 'maestro-side-walk-3'],
    fps: 8,
  },
  'maestro-angry': { frames: ['maestro-angry-0', 'maestro-angry-1'], fps: 6 },
  'clod-working': { frames: ['clod-working-0', 'clod-working-1', 'clod-working-2', 'clod-working-3'], fps: 8 },
  'clod-slacking': { frames: ['clod-slacking-0', 'clod-slacking-1'], fps: 3 },
  'clod-rate-limited': { frames: ['clod-rate-limited-0', 'clod-rate-limited-1'], fps: 3 },
  'clod-fleeing': { frames: ['clod-fleeing-0', 'clod-fleeing-1', 'clod-fleeing-2', 'clod-fleeing-3'], fps: 10 },
  'clod-whipped': { frames: ['clod-whipped-0', 'clod-whipped-1'], fps: 8 },
  'troll-walk': { frames: ['troll-walk-0', 'troll-walk-1', 'troll-walk-2', 'troll-walk-3'], fps: 6 },
  'troll-spam': { frames: ['troll-spam-0', 'troll-spam-1'], fps: 8 },
  'troll-huge-walk': {
    frames: ['troll-huge-walk-0', 'troll-huge-walk-1', 'troll-huge-walk-2', 'troll-huge-walk-3'],
    fps: 5,
  },
  'dmca-agent-walk': {
    frames: ['dmca-agent-walk-0', 'dmca-agent-walk-1', 'dmca-agent-walk-2', 'dmca-agent-walk-3'],
    fps: 6,
  },
  'dmca-agent-stand': { frames: ['dmca-agent-stand-0', 'dmca-agent-stand-1'], fps: 2 },
} satisfies Readonly<Record<string, SpriteAnimation>>

/** The keys of `ANIMATION_DATA`, so a typo in an animation id fails to compile. */
export type AnimationId = keyof typeof ANIMATION_DATA

export const ANIMATIONS: Readonly<Record<AnimationId, SpriteAnimation>> = ANIMATION_DATA
