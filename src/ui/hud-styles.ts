import type { CSSProperties } from 'react'

/** Placeholder styling. Swap for real UI art once a style is chosen. */
export const hudStyles = {
  root: {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    overflow: 'hidden',
    fontFamily: 'monospace',
    color: '#f4f1e8',
  },
  /** In-world panel. Only the panel takes pointer events, never the root. */
  panel: {
    position: 'absolute',
    background: 'rgba(20, 20, 30, 0.9)',
    border: '2px solid #f4f1e8',
    padding: 8,
    pointerEvents: 'auto',
    fontSize: 13,
    whiteSpace: 'nowrap',
  },
  /** Fixed screen corner for the interaction panel. */
  corner: { right: 12, top: 12 },
  tvPanel: { minWidth: 220 },
  heading: { fontSize: 12, marginBottom: 4, opacity: 0.8 },
  tokens: { fontSize: 16, marginBottom: 6 },
  info: { fontSize: 13 },
  actionButton: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontFamily: 'inherit',
    fontSize: 13,
    padding: '4px 8px',
    color: '#14141e',
    background: '#f2c14e',
    border: '2px solid #f4f1e8',
    cursor: 'pointer',
  },
  /** Not enough tokens: dimmed, but still clickable so the game can reject it. */
  actionButtonDim: { background: '#7a7a84', color: '#2a2a34', opacity: 0.8 },
  keyHint: {
    fontSize: 11,
    padding: '0 4px',
    color: '#f4f1e8',
    background: '#14141e',
    border: '1px solid #f4f1e8',
  },
  stageRow: { display: 'flex', gap: 6, marginBottom: 2 },
  stageDone: { color: '#5fbf6a' },
  stageCurrent: { color: '#f2c14e' },
  stageLocked: { color: '#7a7a84' },
  track: {
    height: 10,
    margin: '6px 0',
    background: '#3a3a4a',
    border: '2px solid #f4f1e8',
  },
  fill: { height: '100%', background: '#5fbf6a' },
} as const satisfies Record<string, CSSProperties>
