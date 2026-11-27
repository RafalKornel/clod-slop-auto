import type { GameState } from '../../core'

/** The whole state as plain data: class fields are kept, methods are dropped. */
export function snapshotOf(state: GameState): unknown {
  return JSON.parse(JSON.stringify(state))
}
