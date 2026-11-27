import type { GameState } from '../core'
import { valueAtLevel } from './level-values'
import type { GameTuning } from './tuning'

/**
 * The one place that writes the Clod price, desk price and tier upgrade prices:
 * derives them from `office.level` and the tuning. Called when the office is
 * set up and when it is upgraded, so prices change only with the office level.
 */
export function withShopPrices(state: GameState, tuning: GameTuning['shop']): GameState {
  const { level } = state.office
  return state.withShop(
    state.shop.withPrices({
      clodPrice: valueAtLevel(tuning.clodPrices, level),
      deskPrice: valueAtLevel(tuning.deskPrices, level),
      tierUpgradePrices: tuning.tierUpgradePrices,
    }),
  )
}
