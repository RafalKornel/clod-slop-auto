import type { GameState, OfficeUpgradeOffer } from '../core'
import type { GameTuning } from './tuning'

/** Price in tokens to upgrade the office to `level` (2 or more). Exponential. */
export function officeUpgradePrice(level: number, tuning: GameTuning['office']): number {
  return Math.round(tuning.firstUpgradePrice * tuning.upgradePriceGrowth ** (level - 2))
}

function offerFor(
  state: GameState,
  tuning: GameTuning['office'],
  maxLevel: number,
): OfficeUpgradeOffer {
  const { level } = state.office
  if (level >= maxLevel) return { kind: 'max-level' }
  if (level >= state.shop.unlockedOfficeLevel) return { kind: 'locked' }
  return { kind: 'available', price: officeUpgradePrice(level + 1, tuning) }
}

/**
 * The one place that writes `shop.officeUpgrade`: derives it from
 * `office.level`, `shop.unlockedOfficeLevel` and the highest level.
 */
export function withOfficeOffer(
  state: GameState,
  tuning: GameTuning['office'],
  maxLevel: number,
): GameState {
  return {
    ...state,
    shop: { ...state.shop, officeUpgrade: offerFor(state, tuning, maxLevel) },
  }
}
