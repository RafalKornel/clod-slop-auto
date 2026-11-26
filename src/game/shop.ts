import type { Clod, ClodId, GameEvent } from '../core'
import type { Rule } from './step-result'
import type { GameTuning } from './tuning'

/**
 * Handles `buy-clod(deskId)`: the desk must exist and be free, and there must
 * be enough tokens; the price then rises.
 *
 * D3: require the player in range, resolve `interact` with `nearestInteractable`,
 * and handle `buy-desk`, `upgrade-clod` and `upgrade-office`.
 */
export function createShopRule(tuning: GameTuning): Rule {
  return (state, input) => {
    let current = state
    const events: GameEvent[] = []
    for (const action of input.actions) {
      if (action.kind !== 'buy-clod') continue
      const desk = current.office.desks.find((d) => d.id === action.deskId)
      if (desk === undefined) {
        events.push({ kind: 'purchase-rejected', reason: 'unknown-desk' })
        continue
      }
      if (current.clods.some((clod) => clod.deskId === desk.id)) {
        events.push({ kind: 'purchase-rejected', reason: 'desk-occupied' })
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
        tier: 'free',
        motivation: 1,
        activity: { kind: 'working' },
      }
      current = {
        ...current,
        tokens: current.tokens - current.shop.clodPrice,
        shop: {
          ...current.shop,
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
