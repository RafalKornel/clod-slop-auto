import type { CSSProperties } from 'react'

type StyleWithVariables = CSSProperties & { readonly [name: `--${string}`]: string }

/** What the touch layout changes in the HUD, merged over the desktop styles. */
export type TouchHudStyle = {
  /** CSS variables for the whole HUD: smaller faces and pips. */
  readonly root: StyleWithVariables
  /** Px at the bottom that tutorial cards stay out of, where the controls are. */
  readonly cardBottomInset: number
}

/** Made for an upright phone: six faces must leave room beside them. */
export const TOUCH_HUD_STYLE: TouchHudStyle = {
  root: { '--hud-face-size': '40px', '--hud-pip-size': '4px' },
  cardBottomInset: 200,
}

export const touchLayoutStyles = {
  /** The top-right column, closer to the corner and drawn 30% smaller, text included. */
  corner: {
    right: 'calc(6px + env(safe-area-inset-right, 0px))',
    top: 'calc(6px + env(safe-area-inset-top, 0px))',
    padding: 8,
    transform: 'scale(0.7)',
    transformOrigin: 'top right',
  },
  /** The debug menu fills the screen and scrolls. */
  debugMenu: {
    top: 8,
    right: 8,
    bottom: 8,
    left: 8,
    maxWidth: 'none',
    overflowY: 'auto',
    touchAction: 'pan-y',
    background: 'var(--hud-ink)',
  },
} as const satisfies Record<string, CSSProperties>
