import type { Desk, DeskId, DeskSpotId, GameState, StepResult } from '../core'
import { withinRange } from './interaction'
import { grownPrice } from './prices'
import { rejected } from './purchase'
import type { GameTuning } from './tuning'

/**
 * Buys the desk at an empty desk spot: the spot is removed and a desk with the
 * same bounds and seat is added. Checks, in order: spot exists, player in
 * range, enough tokens. The desk price then grows.
 */
export function buyDesk(
  state: GameState,
  spotId: DeskSpotId,
  tuning: GameTuning,
): StepResult {
  const spot = state.office.deskSpots.find((s) => s.id === spotId)
  if (spot === undefined) return rejected(state, 'unknown-desk-spot')
  if (!withinRange(state, spot.bounds, tuning.interaction.range)) {
    return rejected(state, 'out-of-range')
  }
  if (state.tokens < state.shop.deskPrice) return rejected(state, 'not-enough-tokens')
  const deskId: DeskId = `desk-${state.nextEntityNumber}`
  const desk: Desk = { id: deskId, bounds: spot.bounds, seat: spot.seat }
  return {
    state: {
      ...state,
      tokens: state.tokens - state.shop.deskPrice,
      shop: {
        ...state.shop,
        deskPrice: grownPrice(state.shop.deskPrice, tuning.shop.deskPriceGrowth),
      },
      office: {
        ...state.office,
        desks: [...state.office.desks, desk],
        deskSpots: state.office.deskSpots.filter((s) => s.id !== spot.id),
      },
      nextEntityNumber: state.nextEntityNumber + 1,
    },
    events: [{ kind: 'desk-purchased', deskId, spotId: spot.id }],
  }
}
