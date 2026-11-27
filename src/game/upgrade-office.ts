import type { GameState, StepResult } from '../core'
import { withinRange } from './interaction'
import { applyOfficeLevel } from './office-levels'
import type { OfficeLevels } from './office-levels'
import { withOfficeOffer } from './office-offer'
import { rejected } from './purchase'
import { withShopPrices } from './shop-prices'
import type { GameTuning } from './tuning'

/**
 * The office upgrade at the Maestro's desk. Checks, in order: player in range,
 * the offer (locked or max level), enough tokens. Then charges the price,
 * raises the level, applies the next level's layout, refreshes the prices and
 * the offer.
 */
export function upgradeOffice(
  state: GameState,
  tuning: GameTuning,
  levels: OfficeLevels,
): StepResult {
  if (!withinRange(state, state.office.maestroDesk.bounds, tuning.interaction.range)) {
    return rejected(state, 'out-of-range')
  }
  const offer = state.shop.officeUpgrade
  switch (offer.kind) {
    case 'locked':
      return rejected(state, 'office-upgrade-locked')
    case 'max-level':
      return rejected(state, 'office-max-level')
    case 'available': {
      const layout = levels[state.office.level]
      if (layout === undefined) return rejected(state, 'office-max-level')
      if (state.tokens < offer.price) return rejected(state, 'not-enough-tokens')
      const level = state.office.level + 1
      const paid = state.pay(offer.price)
      return {
        state: withOfficeOffer(
          withShopPrices(applyOfficeLevel(paid, level, layout), tuning.shop),
          tuning.office,
          levels.length,
        ),
        events: [{ kind: 'office-upgraded', level }],
      }
    }
  }
}
