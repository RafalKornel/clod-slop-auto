import { useEffect, useState } from 'react'

/** `KeyboardEvent.code` of the key that shows and hides the debug menu. */
const TOGGLE_KEY = 'KeyO'

/** Whether the debug menu is open. The O key toggles it, and so does `toggle`. */
export function useDebugMenu(): { readonly open: boolean; readonly toggle: () => void } {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    // Production builds have no debug menu, so there is no key to listen for.
    if (!import.meta.env.DEV) return
    const onKeyDown = (event: KeyboardEvent) => {
      // Leave held keys and browser shortcuts (Ctrl+O) alone.
      if (event.code !== TOGGLE_KEY || event.repeat) return
      if (event.ctrlKey || event.metaKey || event.altKey) return
      setOpen((value) => !value)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  const toggle = () => {
    if (!import.meta.env.DEV) return
    setOpen((value) => !value)
  }

  return { open, toggle }
}
