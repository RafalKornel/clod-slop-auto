import type { GameState, StepResult } from '../core'
import { withinRange } from './interaction'
import { rejected } from './purchase'
import { withWhipOffer } from './whip-offer'
import type { GameTuning } from './tuning'

/**
 * The whip upgrade at the drum kit. Checks, in order: player in range,
 * the offer (locked or max level), enough tokens. Then charges the price, raises the
 * whip level and refreshes the offer.
 */
export function upgradeWhip(state: GameState, tuning: GameTuning): StepResult {
  if (!withinRange(state, state.office.drumKit.bounds, tuning.interaction.range)) {
    return rejected(state, 'out-of-range')
  }
  const offer = state.shop.whipUpgrade
  switch (offer.kind) {
    case 'locked':
      return rejected(state, 'whip-upgrade-locked')
    case 'max-level':
      return rejected(state, 'whip-max-level')
    case 'available': {
      if (state.tokens < offer.price) return rejected(state, 'not-enough-tokens')
      return raiseWhipLevel(state.pay(offer.price), tuning)
    }
  }
}

/**
 * Sets the whip to `level` (clamped to 0..max) without checking range, the stage gate or tokens,
 * and refreshes the offer. For the debug menu. A charge or spin in progress is dropped, as it may not be unlocked.
 */
export function setWhipLevel(state: GameState, level: number, tuning: GameTuning): StepResult {
  const clamped = Math.min(Math.max(Math.round(level), 0), tuning.whip.upgrade.maxLevel)
  const player = state.player.whipUpgradedTo(clamped).withWhipReady()
  return {
    state: withWhipOffer(state.withPlayer(player), tuning.whip),
    events: clamped > state.player.whipLevel ? [{ kind: 'whip-upgraded', level: clamped }] : [],
  }
}

/**
 * Raises the whip one level without checking range, the offer or tokens, and refreshes the offer.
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
