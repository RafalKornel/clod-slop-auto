import type { GameState, WhipUpgradeOffer } from '../core'
import type { GameTuning } from './tuning'
import { moveUnlockedAt } from './whip-moves'

/** Price in tokens of the upgrade that takes the whip to `level` (1 or more). Exponential. */
export function whipUpgradePrice(level: number, tuning: GameTuning['whip']): number {
  return Math.round(tuning.upgrade.firstPrice * tuning.upgrade.priceGrowth ** (level - 1))
}

function offerFor(state: GameState, tuning: GameTuning['whip']): WhipUpgradeOffer {
  const { whipLevel } = state.player
  if (whipLevel >= tuning.upgrade.maxLevel) return { kind: 'max-level' }
  const next = whipLevel + 1
  return { kind: 'available', price: whipUpgradePrice(next, tuning), unlocks: moveUnlockedAt(next, tuning) }
}

/**
 * The one place that writes `shop.whipUpgrade`: derives it from the player's
 * whip level and the tuning.
 */
export function withWhipOffer(state: GameState, tuning: GameTuning['whip']): GameState {
  return state.withShop(state.shop.withWhipUpgrade(offerFor(state, tuning)))
}
