import type { CSSProperties } from 'react'

/**
 * Menu overlay in the HUD's look (`src/index.css` variables). The shade is a plain 50% black over
 * the game, so the game stays visible behind it.
 */
export const menuStyles = {
  overlay: {
    position: 'absolute',
    inset: 0,
    zIndex: 100,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxSizing: 'border-box',
    padding: 16,
    background: 'rgba(0, 0, 0, 0.5)',
    pointerEvents: 'auto',
  },
  panel: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    boxSizing: 'border-box',
    width: '100%',
    maxWidth: 320,
    padding: 20,
    background: 'var(--hud-panel-bg)',
    border: 'var(--hud-edge)',
    borderRadius: 'var(--hud-radius)',
    boxShadow: 'var(--hud-glow)',
    color: 'var(--hud-text)',
    textShadow: 'var(--hud-text-shadow)',
    fontFamily: 'var(--hud-font)',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    lineHeight: 1.3,
    textAlign: 'center',
    color: 'var(--hud-number)',
    textShadow: 'var(--hud-number-shadow)',
  },
  credit: { fontSize: 11, textAlign: 'center', color: 'var(--hud-text-dim)' },
  link: { color: 'var(--hud-pink-light)' },
  logo: { display: 'block', width: '100%', height: 'auto' },
  heading: { fontSize: 13, fontWeight: 'bold', textAlign: 'center' },
  text: { fontSize: 11, lineHeight: 1.4, textAlign: 'center', color: 'var(--hud-text-dim)' },
  buttons: { display: 'flex', flexDirection: 'column', gap: 8 },
  button: {
    padding: '10px 12px',
    fontFamily: 'inherit',
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'center',
    color: 'var(--hud-text)',
    textShadow: 'none',
    background: 'var(--hud-dusk-mid)',
    border: 'none',
    borderRadius: 'var(--hud-radius)',
    cursor: 'pointer',
  },
  buttonSelected: {
    color: 'var(--hud-ink)',
    background: 'var(--hud-sunset)',
    boxShadow: 'var(--hud-button-glow)',
  },
  hint: { fontSize: 11, textAlign: 'center', color: 'var(--hud-text-dim)' },
} as const satisfies Record<string, CSSProperties>
