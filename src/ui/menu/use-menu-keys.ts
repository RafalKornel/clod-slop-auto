import { useEffect } from 'react'
import type { MenuAction, MenuScreen } from '../../core'
import type { MenuItem } from './menu-model'
import { moveSelection } from './menu-model'

const UP_KEYS: readonly string[] = ['ArrowUp', 'KeyW']
const DOWN_KEYS: readonly string[] = ['ArrowDown', 'KeyS']
const CONFIRM_KEYS: readonly string[] = ['KeyE', 'Space']

/**
 * Keyboard for the menus. Escape always opens or closes the pause menu. While a menu is up,
 * W/S or the arrows move the selection and E or Space confirms it.
 */
export function useMenuKeys(
  screen: MenuScreen,
  items: readonly MenuItem[],
  selected: number,
  select: (index: number) => void,
  send: (action: MenuAction) => void,
): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // Held keys and browser shortcuts (Ctrl+S) are left alone.
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      if (event.code === 'Escape') {
        event.preventDefault()
        send({ kind: 'escape' })
        return
      }
      if (screen === 'playing') return
      if (UP_KEYS.includes(event.code)) {
        event.preventDefault()
        select(moveSelection(selected, items.length, -1))
        return
      }
      if (DOWN_KEYS.includes(event.code)) {
        event.preventDefault()
        select(moveSelection(selected, items.length, 1))
        return
      }
      if (CONFIRM_KEYS.includes(event.code)) {
        event.preventDefault()
        const item = items[selected]
        if (item !== undefined) send(item.action)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [screen, items, selected, select, send])
}
