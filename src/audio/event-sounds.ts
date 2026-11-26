import type { GameEvent } from '../core'
import type { SoundId } from './sound-recipe'

/** Which sound a game event triggers. Exhaustive: a new event kind fails to compile here. */
export function soundForEvent(event: GameEvent): SoundId {
  switch (event.kind) {
    case 'whip-cracked':
      return 'whip-crack'
    case 'clod-whipped':
      return 'coin'
    case 'clod-started-slacking':
      return 'slack'
    case 'clod-rate-limited':
      return 'rate-limit'
    case 'clod-purchased':
      return 'purchase'
    case 'purchase-rejected':
      return 'denied'
    case 'troll-arrived':
      return 'troll-ping'
    case 'troll-removed':
      return 'troll-removed'
    case 'milestone-reached':
      return 'milestone'
    case 'stage-completed':
      return 'stage-complete'
  }
}
