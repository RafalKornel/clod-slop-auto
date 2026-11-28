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
 *   'jayson-idle': { frames: ['jayson-idle-0', 'jayson-idle-1', 'jayson-idle-2', 'jayson-idle-3'], fps: 4 },
 *
 * Draw it with `animationFrame(ANIMATIONS['jayson-idle'], time, phase)` from `rendering`, which
 * picks the `SpriteId` for a sprite draw command.
 */
export const ANIMATION_DATA = {
  'fan-standing': {
    frames: ['fan-standing-0', 'fan-standing-1', 'fan-standing-2', 'fan-standing-3'],
    fps: 8,
  },
  washer: { frames: ['washer-0', 'washer-1', 'washer-2', 'washer-3'], fps: 6 },
  grill: { frames: ['grill-0', 'grill-1', 'grill-2', 'grill-3'], fps: 6 },
  'work-desk': { frames: ['work-desk-0', 'work-desk-1', 'work-desk-2', 'work-desk-3'], fps: 4 },
  'server-rack': { frames: ['server-rack-0', 'server-rack-1', 'server-rack-2', 'server-rack-3'], fps: 4 },
  'jayson-idle': { frames: ['jayson-idle-0', 'jayson-idle-1', 'jayson-idle-2', 'jayson-idle-3'], fps: 4 },
  'maestro-down-idle': {
    frames: ['maestro-down-idle-0', 'maestro-down-idle-1', 'maestro-down-idle-2', 'maestro-down-idle-3'],
    fps: 4,
  },
  'maestro-down-walk': {
    frames: ['maestro-down-walk-0', 'maestro-down-walk-1', 'maestro-down-walk-2', 'maestro-down-walk-3', 'maestro-down-walk-4', 'maestro-down-walk-5'],
    fps: 10,
  },
  'maestro-up-idle': {
    frames: ['maestro-up-idle-0', 'maestro-up-idle-1', 'maestro-up-idle-2', 'maestro-up-idle-3'],
    fps: 4,
  },
  'maestro-up-walk': {
    frames: ['maestro-up-walk-0', 'maestro-up-walk-1', 'maestro-up-walk-2', 'maestro-up-walk-3', 'maestro-up-walk-4', 'maestro-up-walk-5'],
    fps: 10,
  },
  'maestro-side-idle': {
    frames: ['maestro-side-idle-0', 'maestro-side-idle-1', 'maestro-side-idle-2', 'maestro-side-idle-3'],
    fps: 4,
  },
  'maestro-side-walk': {
    frames: ['maestro-side-walk-0', 'maestro-side-walk-1', 'maestro-side-walk-2', 'maestro-side-walk-3', 'maestro-side-walk-4', 'maestro-side-walk-5'],
    fps: 10,
  },
  'maestro-angry': {
    frames: ['maestro-angry-0', 'maestro-angry-1', 'maestro-angry-2', 'maestro-angry-3'],
    fps: 8,
  },
  'clod-working': {
    frames: ['clod-working-0', 'clod-working-1', 'clod-working-2', 'clod-working-3', 'clod-working-4', 'clod-working-5'],
    fps: 8,
  },
  'clod-slacking': {
    frames: ['clod-slacking-0', 'clod-slacking-1', 'clod-slacking-2', 'clod-slacking-3'],
    fps: 4,
  },
  'clod-rate-limited': {
    frames: ['clod-rate-limited-0', 'clod-rate-limited-1', 'clod-rate-limited-2', 'clod-rate-limited-3'],
    fps: 4,
  },
  'clod-fleeing': {
    frames: ['clod-fleeing-0', 'clod-fleeing-1', 'clod-fleeing-2', 'clod-fleeing-3', 'clod-fleeing-4', 'clod-fleeing-5'],
    fps: 10,
  },
  // Played once from the hit, and its length is how long a hit reaction lasts. A repeated frame is
  // held: the turn to the player shows for 0.3 s, the others for 0.1 s each.
  'clod-whipped': {
    frames: ['clod-whipped-0', 'clod-whipped-0', 'clod-whipped-0', 'clod-whipped-1', 'clod-whipped-2', 'clod-whipped-3'],
    fps: 10,
  },
  'subagent-haiku': {
    frames: ['subagent-haiku-0', 'subagent-haiku-1', 'subagent-haiku-2', 'subagent-haiku-3', 'subagent-haiku-4', 'subagent-haiku-5'],
    fps: 8,
  },
  'subagent-sonnet': {
    frames: ['subagent-sonnet-0', 'subagent-sonnet-1', 'subagent-sonnet-2', 'subagent-sonnet-3', 'subagent-sonnet-4', 'subagent-sonnet-5'],
    fps: 8,
  },
  'subagent-opus': {
    frames: ['subagent-opus-0', 'subagent-opus-1', 'subagent-opus-2', 'subagent-opus-3', 'subagent-opus-4', 'subagent-opus-5'],
    fps: 8,
  },
  'subagent-fable': {
    frames: ['subagent-fable-0', 'subagent-fable-1', 'subagent-fable-2', 'subagent-fable-3', 'subagent-fable-4', 'subagent-fable-5'],
    fps: 8,
  },
  'troll-walk': {
    frames: ['troll-walk-0', 'troll-walk-1', 'troll-walk-2', 'troll-walk-3', 'troll-walk-4', 'troll-walk-5'],
    fps: 10,
  },
  'troll-spam': { frames: ['troll-spam-0', 'troll-spam-1', 'troll-spam-2', 'troll-spam-3'], fps: 8 },
  'troll-huge-walk': {
    frames: ['troll-huge-walk-0', 'troll-huge-walk-1', 'troll-huge-walk-2', 'troll-huge-walk-3', 'troll-huge-walk-4', 'troll-huge-walk-5'],
    fps: 7,
  },
  'dmca-agent-walk': {
    frames: ['dmca-agent-walk-0', 'dmca-agent-walk-1', 'dmca-agent-walk-2', 'dmca-agent-walk-3', 'dmca-agent-walk-4', 'dmca-agent-walk-5'],
    fps: 9,
  },
  'floor-water': {
    frames: [
      'floor-water-0', 'floor-water-1', 'floor-water-2', 'floor-water-3',
      'floor-water-4', 'floor-water-5', 'floor-water-6', 'floor-water-7',
    ],
    fps: 2,
  },
  'dmca-agent-stand': {
    frames: ['dmca-agent-stand-0', 'dmca-agent-stand-1', 'dmca-agent-stand-2', 'dmca-agent-stand-3'],
    fps: 4,
  },
} satisfies Readonly<Record<string, SpriteAnimation>>

/** The keys of `ANIMATION_DATA`, so a typo in an animation id fails to compile. */
export type AnimationId = keyof typeof ANIMATION_DATA

export const ANIMATIONS: Readonly<Record<AnimationId, SpriteAnimation>> = ANIMATION_DATA
