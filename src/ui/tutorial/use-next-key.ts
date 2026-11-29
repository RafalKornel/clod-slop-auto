import { useEffect } from 'react'

/** Not Space: the player is often still whipping when a card appears. */
const NEXT_KEY = 'KeyE'

/** Calls `onNext` when E is pressed, while `active`. */
export function useNextKey(active: boolean, onNext: () => void): void {
  useEffect(() => {
    if (!active) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== NEXT_KEY || event.repeat) return
      event.preventDefault()
      onNext()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [active, onNext])
}
