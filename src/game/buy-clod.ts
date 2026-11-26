import type { Clod, ClodId, DeskId, GameState, StepResult } from '../core'
import { withinRange } from './interaction'
import { grownPrice } from './prices'
import { rejected } from './purchase'
import type { GameTuning } from './tuning'

/**
 * Buys a free-tier Clod at an empty desk. Checks, in order: desk exists, player
 * in range, desk empty, enough tokens. The Clod price then grows.
 */
export function buyClod(
  state: GameState,
  deskId: DeskId,
  tuning: GameTuning,
): StepResult {
  const desk = state.office.desks.find((d) => d.id === deskId)
  if (desk === undefined) return rejected(state, 'unknown-desk')
  if (!withinRange(state, desk.bounds, tuning.interaction.range)) {
    return rejected(state, 'out-of-range')
  }
  if (state.clods.some((clod) => clod.deskId === desk.id)) {
    return rejected(state, 'desk-occupied')
  }
  if (state.tokens < state.shop.clodPrice) return rejected(state, 'not-enough-tokens')
  const clodId: ClodId = `clod-${state.nextEntityNumber}`
  const clod: Clod = {
    id: clodId,
    deskId: desk.id,
    tier: 'free',
    motivation: tuning.shop.newClodMotivation,
    activity: { kind: 'working' },
  }
  return {
    state: {
      ...state,
      tokens: state.tokens - state.shop.clodPrice,
      shop: {
        ...state.shop,
        clodPrice: grownPrice(state.shop.clodPrice, tuning.shop.priceGrowth),
      },
      clods: [...state.clods, clod],
      nextEntityNumber: state.nextEntityNumber + 1,
    },
    events: [{ kind: 'clod-purchased', clodId }],
  }
}
