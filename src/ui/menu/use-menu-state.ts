import { useSyncExternalStore } from 'react'
import type { MenuControl, MenuState } from '../../core'

/** Subscribes a component to the menus' screen and settings. */
export function useMenuState(menu: MenuControl): MenuState {
  return useSyncExternalStore(menu.subscribe, menu.getState)
}
