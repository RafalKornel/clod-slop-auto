import type { GameState, StateReader } from '../core'

export type StateStore = {
  readonly reader: StateReader
  /** Publishes a new state. Listeners fire only when the reference changed. */
  readonly set: (state: GameState) => void
}

export function createStateStore(initial: GameState): StateStore {
  let state = initial
  const listeners = new Set<() => void>()

  return {
    reader: {
      getState: () => state,
      subscribe(listener) {
        listeners.add(listener)
        return () => {
          listeners.delete(listener)
        }
      },
    },
    set(next) {
      if (next === state) return
      state = next
      for (const listener of [...listeners]) listener()
    },
  }
}
