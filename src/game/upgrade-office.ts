import type { GameState, StepResult } from '../core'
import { withinRange } from './interaction'
import { rejected } from './purchase'
import type { GameTuning } from './tuning'

/**
 * The office upgrade at the Maestro's desk. Checks the player is in range,
 * then the shop offer. D4: stages unlock upgrades and set `shop.officeUpgrade`;
 * until then it is always `locked`, so nothing can be bought.
 */
export function upgradeOffice(state: GameState, tuning: GameTuning): StepResult {
  if (!withinRange(state, state.office.maestroDesk.bounds, tuning.interaction.range)) {
    return rejected(state, 'out-of-range')
  }
  const offer = state.shop.officeUpgrade
  switch (offer.kind) {
    case 'locked':
      return rejected(state, 'office-upgrade-locked')
    case 'max-level':
      return rejected(state, 'office-max-level')
    case 'available':
      // D4: charge `offer.price`, raise the level, swap the layout, emit `office-upgraded`.
      return rejected(state, 'office-upgrade-locked')
  }
}
