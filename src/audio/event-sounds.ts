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
    case 'desk-purchased':
    case 'clod-upgraded':
    case 'office-upgraded':
      // D8: own sounds for desks, tier upgrades and office upgrades.
      return 'purchase'
    case 'purchase-rejected':
      return 'denied'
    case 'troll-arrived':
      return 'troll-ping'
    case 'troll-hit':
      // D8: own hit sound.
      return 'whip-crack'
    case 'troll-defeated':
    case 'troll-removed':
      return 'troll-removed'
    case 'milestone-reached':
      return 'milestone'
    case 'stage-completed':
    case 'stage-started':
      // D8: own sound for the stage start.
      return 'stage-complete'
  }
}
