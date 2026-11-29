import { canUpgradeClod, isUntaught } from '../core'
import type { GameState, LessonId, ShopData } from '../core'

type Offer = ShopData['officeUpgrade'] | ShopData['whipUpgrade']

function isAffordableOffer(state: GameState, offer: Offer): boolean {
  return offer.kind === 'available' && state.tokens >= offer.price
}

function canBuyClod(state: GameState): boolean {
  const taken = new Set(state.clods.map((clod) => clod.deskId))
  const hasEmptyDesk = state.office.desks.some((desk) => !taken.has(desk.id))
  return hasEmptyDesk && state.tokens >= state.shop.clodPrice
}

/**
 * One line for each kind of purchase that is unlocked and that the player can pay for now. While
 * the tutorial runs, a line waits until its purchase has been taught.
 */
export function deriveUpgradeNotices(state: GameState): readonly string[] {
  const notices: readonly (readonly [boolean, LessonId, string])[] = [
    [
      isAffordableOffer(state, state.shop.officeUpgrade),
      'office-upgrade',
      'House upgrade available',
    ],
    [
      state.clods.some((clod) => canUpgradeClod(state, clod)),
      'upgrade-clod',
      'Clod upgrade available',
    ],
    [
      isAffordableOffer(state, state.shop.whipUpgrade),
      'whip-upgrade',
      'Whip upgrade available',
    ],
    [canBuyClod(state), 'buy-clod', 'New Clod available'],
  ]
  return notices.flatMap(([open, lesson, text]) =>
    open && !isUntaught(state.tutorial, lesson) ? [text] : [],
  )
}
