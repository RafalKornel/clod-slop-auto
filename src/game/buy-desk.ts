import { isDeskSpotOpen } from '../core'
import type { DeskId, DeskSpotId, GameState, StepResult } from '../core'
import { withinRange } from './interaction'
import { rejected } from './purchase'
import type { GameTuning } from './tuning'

/**
 * Buys the desk at an empty desk spot: the spot is removed and a desk with the
 * same bounds and seat is added. Checks, in order: spot exists, spot unlocked,
 * player in range, enough tokens. The price does not change.
 */
export function buyDesk(
  state: GameState,
  spotId: DeskSpotId,
  tuning: GameTuning,
): StepResult {
  const spot = state.office.spotById(spotId)
  if (spot === null) return rejected(state, 'unknown-desk-spot')
  if (!isDeskSpotOpen(spot, state.progress)) return rejected(state, 'desk-spot-locked')
  if (!withinRange(state, spot.bounds, tuning.interaction.range)) {
    return rejected(state, 'out-of-range')
  }
  if (state.tokens < state.shop.deskPrice) return rejected(state, 'not-enough-tokens')
  const deskId: DeskId = `desk-${state.nextEntityNumber}`
  return {
    state: state
      .pay(state.shop.deskPrice)
      .withOffice(state.office.buildDeskOn(spot, deskId))
      .consumeEntityNumbers(1),
    events: [{ kind: 'desk-purchased', deskId, spotId: spot.id }],
  }
}
