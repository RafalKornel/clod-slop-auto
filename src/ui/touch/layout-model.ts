/** The layout chosen in the debug menu. `auto` follows the device. */
export type LayoutMode = 'auto' | 'vertical'

/** How far the camera zooms on a phone. */
export type PhoneZoom = 1 | 2

export type Screen = {
  /** CSS px. */
  readonly width: number
  readonly height: number
  /** The main pointer is a finger. */
  readonly touch: boolean
}

/** The touch layout is the vertical one, however the device is held. */
export type Layout =
  | { readonly kind: 'desktop' }
  | {
      readonly kind: 'touch'
      /** The camera takes the phone zoom: a phone-sized screen, or a layout forced for testing. */
      readonly phoneView: boolean
    }

/** Same shape as the renderer's zoom, which `ui` cannot import. */
export type HudZoom = { readonly kind: 'auto' } | { readonly kind: 'fixed'; readonly zoom: number }

/** A screen whose shorter side is under this is a phone. */
const PHONE_SIDE = 600

/** The forced vertical layout shows the touch controls on any device. */
export function deriveLayout(mode: LayoutMode, screen: Screen): Layout {
  if (mode === 'vertical') return { kind: 'touch', phoneView: true }
  if (!screen.touch) return { kind: 'desktop' }
  return { kind: 'touch', phoneView: Math.min(screen.width, screen.height) < PHONE_SIDE }
}

export function deriveZoom(layout: Layout, phoneZoom: PhoneZoom): HudZoom {
  return layout.kind === 'touch' && layout.phoneView
    ? { kind: 'fixed', zoom: phoneZoom }
    : { kind: 'auto' }
}
