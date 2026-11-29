/** Which screen is up. `playing` means no menu: the game runs underneath. */
export type MenuScreen =
  | 'title'
  /** The new game confirmation opened from the title screen. Going back returns there. */
  | 'title-confirm-new-game'
  | 'playing'
  | 'pause'
  | 'confirm-new-game'

/** What the player asks of the menus. Settings keep their value whichever screen is up. */
export type MenuAction =
  /** Escape: opens the pause menu, or closes it (or the confirmation) again. */
  | { readonly kind: 'escape' }
  | { readonly kind: 'start' }
  | { readonly kind: 'resume' }
  | { readonly kind: 'ask-new-game' }
  | { readonly kind: 'cancel-new-game' }
  | { readonly kind: 'new-game' }
  | { readonly kind: 'toggle-sound' }
  | { readonly kind: 'toggle-tutorials' }

export type MenuState = {
  readonly screen: MenuScreen
  readonly soundOn: boolean
  /** Whether saved progress was loaded, so the title screen offers to continue it. */
  readonly hasSave: boolean
}

/** The menus: read by `ui` through `useSyncExternalStore`, changed through `send`. */
export type MenuControl = {
  readonly getState: () => MenuState
  /** Calls `listener` after the state changes. Returns an unsubscribe function. */
  readonly subscribe: (listener: () => void) => () => void
  readonly send: (action: MenuAction) => void
}
