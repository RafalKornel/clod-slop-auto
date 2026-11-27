import type { Vec2 } from '../math/vec2'
import type { GameState } from '../state/game-state'
import type { GameAction } from './actions'

/** Where the mouse is over the game canvas, in browser client space. */
export type Pointer =
  | { readonly kind: 'away' }
  | { readonly kind: 'over'; readonly client: Vec2 }

/** Pulled once per simulation step (implemented by `input`). */
export type ActionSource = {
  /**
   * Returns the actions for the next step. One-off presses are returned once;
   * held controls (movement) are returned on every call while held.
   */
  readonly takeActions: () => readonly GameAction[]
}

/** Pushes an action into the next step (used by `ui`). */
export type ActionSink = (action: GameAction) => void

/** Read access to the live state, shaped for React's `useSyncExternalStore`. */
export type StateReader = {
  readonly getState: () => GameState
  /** Calls `listener` after the state changes. Returns an unsubscribe function. */
  readonly subscribe: (listener: () => void) => () => void
}

/** Converts a browser client position (as in mouse events) to world units. */
export type ScreenToWorld = (clientPoint: Vec2) => Vec2

/**
 * Converts a world position to CSS pixels relative to the top-left of the
 * game canvas (the same origin as an overlay placed over it). Uses the current
 * camera. Implemented by `rendering`, handed to `ui` by `engine`.
 */
export type WorldToScreen = (worldPoint: Vec2) => Vec2

/** The share of the current stage the office adds per second right now (0 when nothing advances). */
export type ProgressRate = (state: GameState) => number

/** The multiplier on all income right now (whip level times office level). */
export type IncomeMultiplier = (state: GameState) => number
