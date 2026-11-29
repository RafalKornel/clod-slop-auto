import type { MenuAction, MenuControl, MenuState } from '../core'
import { isNewGameConfirmation, nextMenuScreen } from './menu-flow'

export type MenuDeps = {
  /** Sound as last saved. */
  readonly soundOn: boolean
  /** Whether saved progress was loaded. */
  readonly hasSave: boolean
  /** Applies and saves the sound setting. */
  readonly setSoundOn: (on: boolean) => void
  readonly toggleTutorials: () => void
  /** Starts the game again from the beginning and forgets the saved progress. */
  readonly newGame: () => void
  /** Drops presses and held keys, so a key used in a menu does nothing in the game. */
  readonly resetInput: () => void
}

/** Owns the menu screen and the sound setting. The game starts on the title screen. */
export function createMenuControl(deps: MenuDeps): MenuControl {
  let state: MenuState = { screen: 'title', soundOn: deps.soundOn, hasSave: deps.hasSave }
  const listeners = new Set<() => void>()

  const publish = (next: MenuState) => {
    if (next === state) return
    state = next
    for (const listener of [...listeners]) listener()
  }

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    send(action: MenuAction) {
      if (action.kind === 'toggle-sound') {
        const soundOn = !state.soundOn
        deps.setSoundOn(soundOn)
        publish({ ...state, soundOn })
        return
      }
      if (action.kind === 'toggle-tutorials') {
        deps.toggleTutorials()
        return
      }
      // Only the confirmation starts a new game, so a stray `new-game` cannot wipe progress.
      if (action.kind === 'new-game' && isNewGameConfirmation(state.screen)) deps.newGame()
      const screen = nextMenuScreen(state.screen, action)
      if (screen === state.screen) return
      deps.resetInput()
      publish({ ...state, screen })
    },
  }
}
