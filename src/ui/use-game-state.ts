import { useSyncExternalStore } from 'react'
import type { GameState, StateReader } from '../core'

/** Subscribes a component to the live game state. */
export function useGameState(reader: StateReader): GameState {
  return useSyncExternalStore(reader.subscribe, reader.getState)
}
