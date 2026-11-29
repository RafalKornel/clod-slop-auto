import type { GameState } from '../core'
import { parseSavedGame } from './game-save-format'
import type { SavedGame } from './game-save-format'
import { snapshotGame } from './game-save'

/** localStorage key: the game's progress, kept between visits in one browser. */
const STORAGE_KEY = 'port-studio.game'

/** The part of `Storage` used here. */
export type GameStore = Pick<Storage, 'getItem' | 'setItem'>

/** The save in storage, or null on a first visit or when storage cannot be read. */
export function readSavedGame(store: () => GameStore): SavedGame | null {
  try {
    return parseSavedGame(store().getItem(STORAGE_KEY))
  } catch {
    // Storage can be blocked. The game then starts fresh.
    return null
  }
}

/** A writer that saves the game's progress whenever what is kept changes. */
export function createGameWriter(store: () => GameStore): (state: GameState) => void {
  let written = ''
  return (state) => {
    const value = JSON.stringify(snapshotGame(state))
    if (value === written) return
    written = value
    try {
      store().setItem(STORAGE_KEY, value)
    } catch {
      // Storage can be blocked. Progress then lasts until reload.
    }
  }
}
