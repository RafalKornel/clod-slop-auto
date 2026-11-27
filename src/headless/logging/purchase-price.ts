import type { GameEvent, GameState } from '../../core'

/** The tokens a purchase event cost, read from the state before the step; 0 for any other event. */
export function purchasePrice(event: GameEvent, before: GameState): number {
  const { shop } = before
  switch (event.kind) {
    case 'clod-purchased':
      return shop.clodPrice
    case 'desk-purchased':
      return shop.deskPrice
    case 'clod-upgraded': {
      const tier = before.clodById(event.clodId)?.tier ?? 'ultra'
      return tier === 'ultra' ? 0 : shop.tierUpgradePrices[tier]
    }
    case 'office-upgraded':
      return shop.officeUpgrade.kind === 'available' ? shop.officeUpgrade.price : 0
    case 'whip-upgraded':
      return shop.whipUpgrade.kind === 'available' ? shop.whipUpgrade.price : 0
    default:
      return 0
  }
}
