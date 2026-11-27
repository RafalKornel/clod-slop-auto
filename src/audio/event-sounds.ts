import { clamp } from '../core'
import type { EnemyKind, GameEvent, PurchaseRejection } from '../core'
import type { SoundCue } from './sound-cue'
import type { SoundId } from './sound-recipe'

/**
 * Tokens earned by one hit at which the smack reaches its highest pitch. Tier multipliers make
 * pays span many orders of magnitude, so the pitch follows their log: each tenfold pay raises it
 * by the same step. Bigger pays past this just stay at the top.
 */
const SMACK_TOKENS_AT_MAX_PITCH = 1_000_000
const SMACK_MAX_PITCH_BOOST = 0.5

/** Smack pitch for a hit: 1 for a hit that paid less than a token, up to 1.5 for a big one. */
export function smackPitch(tokensEarned: number): number {
  if (!Number.isFinite(tokensEarned)) return 1
  const paid = clamp(
    Math.log10(Math.max(1, tokensEarned)) / Math.log10(SMACK_TOKENS_AT_MAX_PITCH),
    0,
    1,
  )
  return 1 + paid * SMACK_MAX_PITCH_BOOST
}

const BACKHAND_PITCH = 1.15
const CRACK_PITCH_PER_LEVEL = 0.06

/** Crack pitch for a whip level: a better whip cracks a little higher and sharper. */
export function crackPitch(level: number): number {
  return 1 + Math.max(0, level) * CRACK_PITCH_PER_LEVEL
}

/** Exhaustive: a new rejection reason fails to compile until it is placed. */
function soundForRejection(reason: PurchaseRejection): SoundId {
  switch (reason) {
    case 'not-enough-tokens':
      return 'denied'
    case 'out-of-range':
    case 'desk-occupied':
    case 'unknown-desk':
    case 'unknown-desk-spot':
    case 'desk-spot-locked':
    case 'unknown-clod':
    case 'tier-maxed':
    case 'tier-locked':
    case 'whip-upgrade-locked':
    case 'office-upgrade-locked':
    case 'office-max-level':
    case 'whip-max-level':
      return 'denied-blocked'
  }
}

/** The sounds of one enemy kind's events. */
type EnemySounds = {
  readonly arrived: SoundId
  readonly hit: SoundId
  readonly defeated: SoundId
  readonly removed: SoundId
  /** The enemy repels the player (its attack). */
  readonly repelled: SoundId
}

/** Exhaustive over `EnemyKind`: a new enemy kind fails to compile until it has sounds. */
const ENEMY_SOUNDS: Readonly<Record<EnemyKind, EnemySounds>> = {
  troll: {
    arrived: 'troll-ping',
    hit: 'troll-hit',
    defeated: 'troll-defeat',
    removed: 'troll-removed',
    repelled: 'troll-hit',
  },
  'dmca-agent': {
    arrived: 'dmca-arrived',
    hit: 'dmca-hit',
    defeated: 'dmca-defeat',
    removed: 'dmca-removed',
    repelled: 'dmca-repel',
  },
}

function cue(id: SoundId, pitch = 1): SoundCue {
  return { id, pitch }
}

/**
 * Which sound a game event triggers, or null for a silent event. Exhaustive: a new
 * event kind fails to compile here.
 */
export function cueForEvent(event: GameEvent): SoundCue | null {
  switch (event.kind) {
    case 'whip-cracked':
      // The backhand swishes a little higher, so a combo sounds like two different strokes.
      return cue('whip-swish', event.direction === 1 ? 1 : BACKHAND_PITCH)
    case 'whip-snapped':
      return cue('whip-crack', crackPitch(event.level))
    case 'whip-charged':
      return cue(event.power === 'charged' ? 'whip-charged' : 'whip-overcharged')
    case 'whip-spun':
      return cue(event.power === 'charged' ? 'whip-spin' : 'whip-spin-long')
    case 'clod-whipped':
      return cue('clod-smack', smackPitch(event.tokensEarned))
    case 'clod-started-fleeing':
      return cue('slack')
    case 'clod-rate-limited':
      return cue('rate-limit')
    case 'clod-purchased':
      return cue('clod-purchase')
    case 'desk-purchased':
      return cue('desk-purchase')
    case 'clod-upgraded':
      return cue('clod-upgrade')
    case 'office-upgraded':
      return cue('office-upgrade')
    case 'whip-upgraded':
      return cue('office-upgrade')
    case 'purchase-rejected':
      return cue(soundForRejection(event.reason))
    case 'enemy-arrived':
      return cue(ENEMY_SOUNDS[event.enemyKind].arrived)
    case 'enemy-hit':
      return cue(ENEMY_SOUNDS[event.enemyKind].hit)
    case 'enemy-defeated':
      return cue(ENEMY_SOUNDS[event.enemyKind].defeated)
    case 'enemy-removed':
      return cue(ENEMY_SOUNDS[event.enemyKind].removed)
    case 'player-repelled':
      return cue(ENEMY_SOUNDS[event.enemyKind].repelled)
    case 'milestone-reached':
      return cue('milestone')
    case 'stage-completed':
      return cue('stage-complete')
    case 'stage-started':
      return cue('stage-start')
    // Silent: progress, steady income, an enemy's hit on a Clod and progress stolen from the TV
    // are shown as floating numbers. Progress stolen repeats every 0.5 s while it is happening.
    case 'office-progressed':
    case 'clod-income':
    case 'clod-drained':
    case 'progress-stolen':
      return null
    case 'clod-frenzy-started':
      return cue('frenzy-start')
    case 'subagent-spawned':
      return cue('subagent-spawn')
    // The Clod smack at its base pitch: it merges with a Clod hit in the same step without
    // changing that hit's pitch, and its cooldown keeps a swing through a swarm from stacking.
    case 'subagent-whipped':
      return cue('clod-smack')
  }
}

export function soundForEvent(event: GameEvent): SoundId | null {
  return cueForEvent(event)?.id ?? null
}
