import { clamp } from '../core'
import type { GameEvent, PurchaseRejection } from '../core'
import type { SoundCue } from './sound-cue'
import type { SoundId } from './sound-recipe'

/**
 * Tokens earned by one hit at which the smack reaches its highest pitch. A Free
 * Clod pays at most 10, so early smashes use the whole range; tier multipliers
 * (up to 35 tokens) just stay at the top.
 */
const SMACK_TOKENS_AT_MAX_PITCH = 10
const SMACK_MAX_PITCH_BOOST = 0.5

/** Smack pitch for a hit: 1 for a hit that paid nothing, up to 1.5 for a big one. */
export function smackPitch(tokensEarned: number): number {
  if (!Number.isFinite(tokensEarned)) return 1
  const paid = clamp(tokensEarned / SMACK_TOKENS_AT_MAX_PITCH, 0, 1)
  return 1 + paid * SMACK_MAX_PITCH_BOOST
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
    case 'unknown-clod':
    case 'tier-maxed':
    case 'office-upgrade-locked':
    case 'office-max-level':
    case 'whip-max-level':
      return 'denied-blocked'
  }
}

function cue(id: SoundId, pitch = 1): SoundCue {
  return { id, pitch }
}

/** Which sound a game event triggers. Exhaustive: a new event kind fails to compile here. */
export function cueForEvent(event: GameEvent): SoundCue {
  switch (event.kind) {
    case 'whip-cracked':
      return cue('whip-swish')
    case 'clod-whipped':
      return cue('clod-smack', smackPitch(event.tokensEarned))
    case 'clod-started-slacking':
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
    case 'troll-arrived':
      return cue('troll-ping')
    case 'troll-hit':
      return cue('troll-hit')
    case 'troll-defeated':
      return cue('troll-defeat')
    case 'troll-removed':
      return cue('troll-removed')
    case 'milestone-reached':
      return cue('milestone')
    case 'stage-completed':
      return cue('stage-complete')
    case 'stage-started':
      return cue('stage-start')
  }
}

export function soundForEvent(event: GameEvent): SoundId {
  return cueForEvent(event).id
}
