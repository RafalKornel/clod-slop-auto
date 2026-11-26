import type { GameState, PurchaseRejection, StepResult } from '../core'

/** A refused purchase: the state is unchanged and the reason is reported. */
export function rejected(state: GameState, reason: PurchaseRejection): StepResult {
  return { state, events: [{ kind: 'purchase-rejected', reason }] }
}
