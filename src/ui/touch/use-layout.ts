import { useEffect, useState } from 'react'
import { deriveLayout } from './layout-model'
import type { Layout, LayoutMode, PhoneZoom, Screen } from './layout-model'

const TOUCH_QUERY = '(pointer: coarse)'

function readScreen(): Screen {
  return {
    width: window.innerWidth,
    height: window.innerHeight,
    touch: window.matchMedia(TOUCH_QUERY).matches,
  }
}

export type LayoutControl = {
  readonly layout: Layout
  readonly mode: LayoutMode
  readonly setMode: (mode: LayoutMode) => void
  readonly phoneZoom: PhoneZoom
  readonly setPhoneZoom: (zoom: PhoneZoom) => void
}

/** The layout for the screen as it is now, with the debug choices. They last until reload. */
export function useLayout(): LayoutControl {
  const [screen, setScreen] = useState(readScreen)
  const [mode, setMode] = useState<LayoutMode>('auto')
  const [phoneZoom, setPhoneZoom] = useState<PhoneZoom>(2)

  useEffect(() => {
    const query = window.matchMedia(TOUCH_QUERY)
    const update = () => {
      setScreen(readScreen())
    }
    window.addEventListener('resize', update)
    query.addEventListener('change', update)
    return () => {
      window.removeEventListener('resize', update)
      query.removeEventListener('change', update)
    }
  }, [])

  return { layout: deriveLayout(mode, screen), mode, setMode, phoneZoom, setPhoneZoom }
}
