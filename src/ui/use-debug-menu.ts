import { useEffect, useState } from 'react'

/** `KeyboardEvent.code` of the key that shows and hides the debug menu. */
const TOGGLE_KEY = 'KeyO'

/** Whether the debug menu is open. The O key toggles it. */
export function useDebugMenu(): boolean {
  const [open, setOpen] = useState(false)

  useEffect(() => {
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

  return open
}
