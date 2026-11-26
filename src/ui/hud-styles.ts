import type { CSSProperties } from 'react'

/** Placeholder styling. Swap for real UI art once a style is chosen. */
export const hudStyles = {
  root: {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    fontFamily: 'monospace',
    color: '#f4f1e8',
  },
  panel: {
    position: 'absolute',
    background: 'rgba(20, 20, 30, 0.85)',
    border: '2px solid #f4f1e8',
    padding: 8,
    pointerEvents: 'auto',
  },
  progressPanel: { top: 8, left: 8, width: 320 },
  shopPanel: { top: 8, right: 8, textAlign: 'right' },
  caption: { fontSize: 12, marginBottom: 4 },
  track: {
    position: 'relative',
    height: 16,
    background: '#3a3a4a',
    border: '2px solid #f4f1e8',
  },
  fill: { height: '100%', background: '#5fbf6a' },
  marker: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    background: '#f4f1e8',
  },
  tokens: { fontSize: 20, marginBottom: 6 },
  button: {
    fontFamily: 'inherit',
    fontSize: 14,
    padding: '6px 10px',
    color: '#14141e',
    background: '#f2c14e',
    border: '2px solid #f4f1e8',
    cursor: 'pointer',
  },
  buttonBlocked: { background: '#7a7a84', cursor: 'not-allowed' },
  hint: { fontSize: 12, marginTop: 4 },
} as const satisfies Record<string, CSSProperties>
