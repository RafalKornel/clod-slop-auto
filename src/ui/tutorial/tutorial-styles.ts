import type { CSSProperties } from 'react'

/** Styles of the tutorial overlay, in the HUD's look (colours from `src/index.css`). */
export const tutorialStyles = {
  root: { position: 'absolute', inset: 0 },
  layer: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    overflow: 'visible',
    pointerEvents: 'none',
  },
  shade: { fill: 'rgba(10, 5, 18, 0.65)' },
  arrowBob: { animation: 'hud-tutorial-bob 0.9s ease-in-out infinite' },
  arrowGlow: {
    fill: 'none',
    stroke: 'var(--hud-pink)',
    strokeWidth: 11,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    opacity: 0.85,
    filter: 'blur(6px)',
  },
  arrowLine: {
    fill: 'none',
    stroke: 'var(--hud-pink-light)',
    strokeWidth: 4,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    opacity: 0.8,
    filter: 'blur(1px)',
  },
  cardPlace: { position: 'absolute' },
  /** Like the plain top-right column: no box, only the soft backing and outlined text. */
  card: {
    position: 'relative',
    // Keeps the backing behind the card's text only.
    isolation: 'isolate',
    boxSizing: 'border-box',
    whiteSpace: 'normal',
    lineHeight: 1.35,
    padding: 18,
    textShadow: 'var(--hud-outline-shadow)',
  },
  cardNarrow: { width: 'min(340px, calc(100vw - 32px))' },
  cardWithSide: { width: 'min(480px, calc(100vw - 32px))' },
  cardWithRow: { width: 'min(540px, calc(100vw - 32px))' },
  content: { display: 'flex', alignItems: 'center', gap: 16 },
  text: { flex: 1, minWidth: 0 },
  title: { fontSize: 16, fontWeight: 'bold', marginBottom: 6, color: 'var(--hud-number)' },
  body: { fontSize: 13 },
  /** Two columns at most, so the text keeps most of the width. */
  samplesBeside: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    maxWidth: 132,
    flexShrink: 0,
  },
  samplesRow: {
    display: 'flex',
    flexWrap: 'nowrap',
    justifyContent: 'space-around',
    gap: 8,
    marginTop: 10,
  },
  /** The office's red for damage numbers. */
  damageNumber: { color: 'rgb(255, 77, 77)' },
  number: {
    position: 'absolute',
    transform: 'translate(-50%, -50%)',
    fontSize: 22,
    fontWeight: 'bold',
    whiteSpace: 'nowrap',
    color: 'var(--hud-number)',
    textShadow: 'var(--hud-outline-shadow), 0 0 12px var(--hud-pink)',
    pointerEvents: 'none',
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 12,
  },
  prompt: { fontSize: 13, fontWeight: 'bold', color: 'var(--hud-pink-light)' },
} as const satisfies Record<string, CSSProperties>
