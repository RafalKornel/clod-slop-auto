import { clamp } from '../core'
import type { GameEvent } from '../core'
import type { SoundCue } from './sound-cue'
import type { SoundId } from './sound-recipe'

/** Tokens earned by one hit at which the smack reaches its highest pitch. */
const SMACK_TOKENS_AT_MAX_PITCH = 20
const SMACK_MAX_PITCH_BOOST = 0.5

/** Smack pitch for a hit: 1 for a hit that paid nothing, up to 1.5 for a big one. */
export function smackPitch(tokensEarned: number): number {
  const paid = clamp(tokensEarned / SMACK_TOKENS_AT_MAX_PITCH, 0, 1)
  return 1 + paid * SMACK_MAX_PITCH_BOOST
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
    case 'purchase-rejected':
      return cue(event.reason === 'not-enough-tokens' ? 'denied' : 'denied-blocked')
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
