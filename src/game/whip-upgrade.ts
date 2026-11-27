import type { GameState, StepResult } from '../core'
import { withinRange } from './interaction'
import { rejected } from './purchase'
import { withWhipOffer } from './whip-offer'
import type { GameTuning } from './tuning'

/**
 * The whip upgrade at the drum kit. Checks, in order: player in range,
 * the offer (max level), enough tokens. Then charges the price, raises the
 * whip level and refreshes the offer.
 */
export function upgradeWhip(state: GameState, tuning: GameTuning): StepResult {
  if (!withinRange(state, state.office.drumKit.bounds, tuning.interaction.range)) {
    return rejected(state, 'out-of-range')
  }
  const offer = state.shop.whipUpgrade
  switch (offer.kind) {
    case 'max-level':
      return rejected(state, 'whip-max-level')
    case 'available': {
      if (state.tokens < offer.price) return rejected(state, 'not-enough-tokens')
      return raiseWhipLevel(state.pay(offer.price), tuning)
    }
  }
}

/**
 * Raises the whip one level without checking range or tokens, and refreshes the offer.
 * Rejected at the highest level.
 */
export function raiseWhipLevel(state: GameState, tuning: GameTuning): StepResult {
  if (state.player.whipLevel >= tuning.whip.upgrade.maxLevel) {
    return rejected(state, 'whip-max-level')
  }
  const level = state.player.whipLevel + 1
  return {
    state: withWhipOffer(state.withPlayer(state.player.whipUpgradedTo(level)), tuning.whip),
    events: [{ kind: 'whip-upgraded', level }],
  }
}
