import { useEffect, useState } from 'react'
import type { HudStyle } from './hud-styles'

/** sessionStorage key for the chosen HUD style. */
const STORAGE_KEY = 'port-studio.hud-style'
const DEFAULT_STYLE: HudStyle = 'plain'

/** Narrows the stored value. Missing or unknown values fall back to the default. */
function parseHudStyle(value: string | null): HudStyle {
  return value === 'boxed' ? 'boxed' : DEFAULT_STYLE
}

function readStoredStyle(): HudStyle {
  try {
    return parseHudStyle(window.sessionStorage.getItem(STORAGE_KEY))
  } catch {
    // Storage can be blocked. The style then lasts until reload.
    return DEFAULT_STYLE
  }
}

function writeStoredStyle(style: HudStyle): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, style)
  } catch {
    // Storage can be blocked. The choice still works for this page.
  }
}

/** The HUD style, plain by default, kept for the browser session. `toggle` switches it. */
export function useHudStyle(): { readonly style: HudStyle; readonly toggle: () => void } {
  const [style, setStyle] = useState<HudStyle>(readStoredStyle)

  useEffect(() => {
    writeStoredStyle(style)
  }, [style])

  const toggle = () => {
    setStyle((current) => (current === 'boxed' ? 'plain' : 'boxed'))
  }

  return { style, toggle }
}
