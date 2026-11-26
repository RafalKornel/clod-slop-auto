import type { GameState, WhipUpgradeOffer } from '../core'
import type { GameTuning } from './tuning'

/** Price in tokens of the upgrade that takes the whip to `level` (1 or more). Exponential. */
export function whipUpgradePrice(level: number, tuning: GameTuning['whip']): number {
  return Math.round(tuning.upgrade.firstPrice * tuning.upgrade.priceGrowth ** (level - 1))
}

function offerFor(state: GameState, tuning: GameTuning['whip']): WhipUpgradeOffer {
  const { whipLevel } = state.player
  if (whipLevel >= tuning.upgrade.maxLevel) return { kind: 'max-level' }
  return { kind: 'available', price: whipUpgradePrice(whipLevel + 1, tuning) }
}

/**
 * The one place that writes `shop.whipUpgrade`: derives it from the player's
 * whip level and the tuning.
 */
export function withWhipOffer(state: GameState, tuning: GameTuning['whip']): GameState {
  return {
    ...state,
    shop: { ...state.shop, whipUpgrade: offerFor(state, tuning) },
  }
}
