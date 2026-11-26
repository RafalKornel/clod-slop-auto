import type { Vec2 } from '../math/vec2'
import type { GameState } from '../state/game-state'
import type { GameAction } from './actions'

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
