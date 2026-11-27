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
  /** Panel box. Only the panel takes pointer events, never the root. */
  panel: {
    background: 'rgba(20, 20, 30, 0.9)',
    border: '2px solid #f4f1e8',
    padding: 8,
    pointerEvents: 'auto',
    fontSize: 13,
    whiteSpace: 'nowrap',
  },
  /** Top-right column holding the status box and the interaction panel. */
  corner: {
    position: 'absolute',
    right: 12,
    top: 12,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: 8,
  },
  /**
   * Top-right status box. Same box look as `progressHud`. Inherits
   * `pointer-events: none` from the root.
   */
  statusHud: {
    minWidth: 200,
    boxSizing: 'border-box',
    background: 'rgba(20, 20, 30, 0.9)',
    border: '2px solid #f4f1e8',
    padding: '4px 8px',
    fontSize: 13,
    whiteSpace: 'nowrap',
  },
  /** Money-counter look. */
  tokens: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffe14d',
    textAlign: 'right',
    marginBottom: 6,
  },
  /** The income line under the token count: smaller, same colour. */
  tokenRate: { fontSize: 13, fontWeight: 'normal' },
  statusSubStage: { textAlign: 'right', color: '#f2c14e' },
  /** Top-left port progress box. Same box look as `statusHud`, fixed width. */
  progressHud: {
    position: 'absolute',
    left: 12,
    top: 12,
    width: 200,
    boxSizing: 'border-box',
    background: 'rgba(20, 20, 30, 0.9)',
    border: '2px solid #f4f1e8',
    padding: '4px 8px',
    fontSize: 13,
    whiteSpace: 'nowrap',
  },
  progressHeader: { display: 'flex', justifyContent: 'space-between', gap: 8 },
  progressStage: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' },
  progressPercent: { flexShrink: 0, fontWeight: 'bold' },
  progressRate: { textAlign: 'right' },
  tvPanel: { minWidth: 300 },
  tvPercent: { fontSize: 48, fontWeight: 'bold', textAlign: 'center', lineHeight: 1.1 },
  tvSubStage: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', color: '#f2c14e' },
  /** Bottom-left, clear of the progress box and the top-right column. */
  debugMenu: { position: 'absolute', left: 12, bottom: 12, maxWidth: 360, whiteSpace: 'normal' },
  debugRow: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  heading: { fontSize: 12, marginBottom: 4, opacity: 0.8 },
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
