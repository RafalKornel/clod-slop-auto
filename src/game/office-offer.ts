import type { GameState, OfficeUpgradeOffer } from '../core'
import { valueAtLevel } from './level-values'
import type { GameTuning } from './tuning'

/** Price in tokens to upgrade the office to `level` (2 or more). */
export function officeUpgradePrice(level: number, tuning: GameTuning['office']): number {
  // The list starts at level 2.
  return valueAtLevel(tuning.upgradePrices, level - 1)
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
  return state.withShop(state.shop.withOfficeUpgrade(offerFor(state, tuning, maxLevel)))
}
