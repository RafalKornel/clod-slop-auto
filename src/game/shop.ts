import type { Clod, ClodId, Desk, GameEvent, GameState } from '../core'
import type { Rule } from './step-result'
import type { GameTuning } from './tuning'

function firstFreeDesk(state: GameState): Desk | null {
  const taken = new Set(state.clods.map((clod) => clod.deskId))
  return state.office.desks.find((desk) => !taken.has(desk.id)) ?? null
}

/** Handles `buy-clod`: a free desk and enough tokens are needed; the price then rises. */
export function createShopRule(tuning: GameTuning): Rule {
  return (state, input) => {
    let current = state
    const events: GameEvent[] = []
    for (const action of input.actions) {
      if (action.kind !== 'buy-clod') continue
      const desk = firstFreeDesk(current)
      if (desk === null) {
        events.push({ kind: 'purchase-rejected', reason: 'no-free-desk' })
        continue
      }
      if (current.tokens < current.shop.clodPrice) {
        events.push({ kind: 'purchase-rejected', reason: 'not-enough-tokens' })
        continue
      }
      const clodId: ClodId = `clod-${current.nextEntityNumber}`
      const clod: Clod = {
        id: clodId,
        deskId: desk.id,
        motivation: 1,
        activity: { kind: 'working' },
      }
      current = {
        ...current,
        tokens: current.tokens - current.shop.clodPrice,
        shop: {
          // Round (not ceil) to avoid float noise like 22.000000000000004; always rises.
          clodPrice: Math.max(
            current.shop.clodPrice + 1,
            Math.round(current.shop.clodPrice * tuning.shop.priceGrowth),
          ),
        },
        clods: [...current.clods, clod],
        nextEntityNumber: current.nextEntityNumber + 1,
      }
      events.push({ kind: 'clod-purchased', clodId })
    }
    return { state: current, events }
  }
}
