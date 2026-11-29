import type { MenuAction, MenuScreen } from '../../core'

export type MenuItem = {
  readonly id: string
  readonly label: string
  readonly action: MenuAction
}

/** What the menus' buttons depend on: the settings and whether there is progress to continue. */
export type MenuView = {
  readonly hasSave: boolean
  readonly soundOn: boolean
  readonly tutorialsOn: boolean
}

function onOff(value: boolean): string {
  return value ? 'on' : 'off'
}

/** The buttons of a screen, top to bottom. The game itself has none. */
export function menuItems(screen: MenuScreen, view: MenuView): readonly MenuItem[] {
  const sound: MenuItem = {
    id: 'sound',
    label: `Sound: ${onOff(view.soundOn)}`,
    action: { kind: 'toggle-sound' },
  }
  const tutorials: MenuItem = {
    id: 'tutorials',
    label: `Tutorials: ${onOff(view.tutorialsOn)}`,
    action: { kind: 'toggle-tutorials' },
  }
  const newGame: MenuItem = {
    id: 'new-game',
    label: 'New game',
    action: { kind: 'ask-new-game' },
  }
  switch (screen) {
    case 'title': {
      const start: MenuItem = {
        id: 'start',
        label: view.hasSave ? 'Continue' : 'Start game',
        action: { kind: 'start' },
      }
      return view.hasSave ? [start, newGame, sound, tutorials] : [start, sound, tutorials]
    }
    case 'pause':
      return [
        { id: 'resume', label: 'Resume', action: { kind: 'resume' } },
        newGame,
        sound,
        tutorials,
      ]
    case 'title-confirm-new-game':
    case 'confirm-new-game':
      return [
        { id: 'confirm', label: 'Yes, start over', action: { kind: 'new-game' } },
        { id: 'cancel', label: 'No, go back', action: { kind: 'cancel-new-game' } },
      ]
    case 'playing':
      return []
  }
}

/** The button after (`step` 1) or before (`step` -1) `index`, wrapping round. */
export function moveSelection(index: number, count: number, step: 1 | -1): number {
  if (count === 0) return 0
  return (index + step + count) % count
}
