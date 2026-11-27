import type { ClodId, DeskId, DeskSpotId, GameAction, GameEvent, GameState } from '../../core'
import { act, done } from './controller'
import type { Controller, Decision } from './controller'
import { directionTo } from './navigate'
import { approach } from './targets'

export type BuyOrder =
  | { readonly item: 'clod'; readonly deskId: DeskId }
  | { readonly item: 'desk'; readonly spotId: DeskSpotId }
  | { readonly item: 'tier'; readonly clodId: ClodId }
  | { readonly item: 'office' }
  | { readonly item: 'whip' }

type Purchase = {
  readonly action: GameAction
  /** Where it is bought. A Clod is upgraded at its desk, wherever it is. */
  readonly placeId: (state: GameState) => string
}

function purchaseOf(order: BuyOrder): Purchase {
  switch (order.item) {
    case 'clod':
      return { action: { kind: 'buy-clod', deskId: order.deskId }, placeId: () => order.deskId }
    case 'desk':
      return { action: { kind: 'buy-desk', spotId: order.spotId }, placeId: () => order.spotId }
    case 'tier':
      return {
        action: { kind: 'upgrade-clod', clodId: order.clodId },
        placeId: (state) => state.clodById(order.clodId)?.deskId ?? order.clodId,
      }
    case 'office':
      return { action: { kind: 'upgrade-office' }, placeId: () => 'maestro-desk' }
    case 'whip':
      return { action: { kind: 'upgrade-whip' }, placeId: () => 'drum-kit' }
  }
}

function outcome(events: readonly GameEvent[]): Decision {
  const rejected = events.find((event) => event.kind === 'purchase-rejected')
  return rejected === undefined ? done('completed', 'bought') : done('rejected', rejected.reason)
}

/** Walks to where the purchase is made, then buys once. */
export function buyController(order: BuyOrder, range: number): Controller {
  const { action, placeId } = purchaseOf(order)
  let bought = false
  return (state, lastEvents) => {
    if (bought) return outcome(lastEvents)
    const place = approach(state, { kind: 'id', id: placeId(state) }, range)
    if (place.kind === 'missing') return done('unknown-target')
    if (!place.arrived) return act([{ kind: 'move', direction: directionTo(state, place.goal) }])
    bought = true
    return act([action])
  }
}
