import type { MenuAction, MenuScreen } from '../core'

/** Whether `screen` asks to confirm a new game. */
export function isNewGameConfirmation(screen: MenuScreen): boolean {
  return screen === 'confirm-new-game' || screen === 'title-confirm-new-game'
}

/**
 * The screen after `action`. Actions that do not apply to `screen` leave it unchanged. Settings
 * (sound, tutorials) never change the screen.
 */
export function nextMenuScreen(screen: MenuScreen, action: MenuAction): MenuScreen {
  switch (action.kind) {
    case 'escape':
      if (screen === 'playing') return 'pause'
      if (screen === 'pause') return 'playing'
      if (screen === 'confirm-new-game') return 'pause'
      if (screen === 'title-confirm-new-game') return 'title'
      return screen
    case 'start':
      return screen === 'title' ? 'playing' : screen
    case 'resume':
      return screen === 'pause' ? 'playing' : screen
    case 'ask-new-game':
      if (screen === 'title') return 'title-confirm-new-game'
      return screen === 'pause' ? 'confirm-new-game' : screen
    case 'cancel-new-game':
      if (screen === 'title-confirm-new-game') return 'title'
      return screen === 'confirm-new-game' ? 'pause' : screen
    case 'new-game':
      return isNewGameConfirmation(screen) ? 'playing' : screen
    case 'toggle-sound':
    case 'toggle-tutorials':
      return screen
  }
}
