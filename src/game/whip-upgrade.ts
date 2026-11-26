import type { GameState, StepResult } from '../core'
import { withinRange } from './interaction'
import { rejected } from './purchase'
import { withWhipOffer } from './whip-offer'
import type { GameTuning } from './tuning'

/**
 * The whip upgrade at the Maestro's desk. Checks, in order: player in range,
 * the offer (max level), enough tokens. Then charges the price, raises the
 * whip level and refreshes the offer.
 */
export function upgradeWhip(state: GameState, tuning: GameTuning): StepResult {
  if (!withinRange(state, state.office.maestroDesk.bounds, tuning.interaction.range)) {
    return rejected(state, 'out-of-range')
  }
  const offer = state.shop.whipUpgrade
  switch (offer.kind) {
    case 'max-level':
      return rejected(state, 'whip-max-level')
    case 'available': {
      if (state.tokens < offer.price) return rejected(state, 'not-enough-tokens')
      const level = state.player.whipLevel + 1
      const paid: GameState = {
        ...state,
        tokens: state.tokens - offer.price,
        player: { ...state.player, whipLevel: level },
      }
      return {
        state: withWhipOffer(paid, tuning.whip),
        events: [{ kind: 'whip-upgraded', level }],
      }
    }
  }
}
