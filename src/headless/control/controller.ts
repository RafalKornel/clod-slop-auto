import type { GameAction, GameEvent, GameState } from '../../core'

/** Why a controller, or the run of it, ended. */
export type StopReason =
  | 'completed'
  | 'duration-elapsed'
  | 'interrupted'
  | 'target-gone'
  | 'unknown-target'
  | 'move-locked'
  | 'rejected'
  | 'run-over'

export type Stop = { readonly reason: StopReason; readonly detail: string }

export type Decision =
  | { readonly kind: 'act'; readonly actions: readonly GameAction[] }
  | { readonly kind: 'done'; readonly stop: Stop }

/**
 * Plays one high-level command by choosing the actions of each step, as a keyboard player would.
 * Called before every step with the state and the previous step's events (none before the first).
 * It never changes the rules: everything goes through `GameAction`.
 */
export type Controller = (state: GameState, lastEvents: readonly GameEvent[]) => Decision

export function act(actions: readonly GameAction[]): Decision {
  return { kind: 'act', actions }
}

export function done(reason: StopReason, detail = ''): Decision {
  return { kind: 'done', stop: { reason, detail } }
}
