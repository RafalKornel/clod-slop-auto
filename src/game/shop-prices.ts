import type { GameState } from '../core'
import { valueAtLevel } from './level-values'
import type { GameTuning } from './tuning'

/**
 * The one place that writes the Clod price, desk price and tier upgrade prices:
 * derives them from the number of owned Clods (Clod price), `office.level`
 * (desk price) and the tuning. Called when the office is set up or upgraded and
 * when a Clod is bought.
 */
export function withShopPrices(state: GameState, tuning: GameTuning['shop']): GameState {
  return state.withShop(
    state.shop.withPrices({
      // `valueAtLevel` counts from 1, so no Clods owned reads the first price.
      clodPrice: valueAtLevel(tuning.clodPrices, state.clods.length + 1),
      deskPrice: valueAtLevel(tuning.deskPrices, state.office.level),
      tierUpgradePrices: tuning.tierUpgradePrices,
    }),
  )
}
