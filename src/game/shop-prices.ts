import type { GameState } from '../core'
import type { GameTuning } from './tuning'

/**
 * The price for `level` from a per-level list: index 0 is level 1, and a level
 * above the list uses the last price.
 */
function priceAtLevel(prices: readonly [number, ...number[]], level: number): number {
  // `level` is clamped into the list, so the fallback only satisfies the type checker.
  return prices[Math.min(level, prices.length) - 1] ?? prices[0]
}

/**
 * The one place that writes the Clod price, desk price and tier upgrade prices:
 * derives them from `office.level` and the tuning. Called when the office is
 * set up and when it is upgraded, so prices change only with the office level.
 */
export function withShopPrices(state: GameState, tuning: GameTuning['shop']): GameState {
  const { level } = state.office
  return state.withShop(
    state.shop.withPrices({
      clodPrice: priceAtLevel(tuning.clodPrices, level),
      deskPrice: priceAtLevel(tuning.deskPrices, level),
      tierUpgradePrices: tuning.tierUpgradePrices,
    }),
  )
}
