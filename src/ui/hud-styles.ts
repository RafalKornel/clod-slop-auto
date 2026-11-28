import type { CSSProperties } from 'react'

/**
 * HUD look: "Vice sunset" (docs/art/STYLE_GUIDE.md). Colours, edges and the font live as
 * `--hud-*` CSS variables in `src/index.css`; this file only references them.
 */
export const hudStyles = {
  root: {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    overflow: 'hidden',
    fontFamily: 'var(--hud-font)',
    fontWeight: 'bold',
    color: 'var(--hud-text)',
    textShadow: 'var(--hud-text-shadow)',
  },
  /** Panel box. Only the panel takes pointer events, never the root. */
  panel: {
    background: 'var(--hud-panel-bg)',
    border: 'var(--hud-edge)',
    borderRadius: 'var(--hud-radius)',
    boxShadow: 'var(--hud-glow)',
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
    background: 'var(--hud-panel-bg)',
    border: 'var(--hud-edge)',
    borderRadius: 'var(--hud-radius)',
    boxShadow: 'var(--hud-glow)',
    padding: '4px 8px',
    fontSize: 13,
    whiteSpace: 'nowrap',
  },
  /** Money-counter look. */
  tokens: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'var(--hud-number)',
    textShadow: 'var(--hud-number-shadow)',
    textAlign: 'right',
    marginBottom: 6,
  },
  /** The income line under the token count: smaller, same colour. */
  tokenRate: { fontSize: 13, fontWeight: 'normal' },
  statusSubStage: { textAlign: 'right', color: 'var(--hud-orange)' },
  /**
   * The Claude face row, first in the top-right column and above every other HUD element. No
   * box, like wanted stars, and filled from the right. Inherits `pointer-events: none` from
   * the root.
   */
  claudePanel: { display: 'flex', flexDirection: 'row-reverse', gap: 4, position: 'relative', zIndex: 1 },
  claudeSlot: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 },
  claudeFace: {
    display: 'block',
    width: 48,
    height: 48,
    filter: 'drop-shadow(2px 2px 0 var(--hud-ink))',
  },
  claudeFaceFrenzied: {
    display: 'block',
    width: 48,
    height: 48,
    filter: 'drop-shadow(0 0 4px var(--hud-number)) drop-shadow(0 0 8px var(--hud-number))',
  },
  claudePips: { display: 'flex', gap: 1, padding: 1, background: 'var(--hud-ink)' },
  claudePipsHidden: { display: 'flex', gap: 1, padding: 1, visibility: 'hidden' },
  claudePip: { width: 6, height: 6, background: 'var(--hud-dusk-mid)' },
  claudePipLit: { width: 6, height: 6, background: 'var(--hud-number)' },
  /** Top-left port progress box. Same box look as `statusHud`, fixed width. */
  progressHud: {
    position: 'absolute',
    left: 12,
    top: 12,
    width: 200,
    boxSizing: 'border-box',
    background: 'var(--hud-panel-bg)',
    border: 'var(--hud-edge)',
    borderRadius: 'var(--hud-radius)',
    boxShadow: 'var(--hud-glow)',
    padding: '4px 8px',
    fontSize: 13,
    whiteSpace: 'nowrap',
  },
  progressHeader: { display: 'flex', justifyContent: 'space-between', gap: 8 },
  progressStage: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' },
  progressPercent: { flexShrink: 0, fontWeight: 'bold', color: 'var(--hud-number)' },
  progressRate: { textAlign: 'right', color: 'var(--hud-number)' },
  tvPanel: { minWidth: 300 },
  tvPercent: {
    fontSize: 48,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 1.1,
    color: 'var(--hud-number)',
    textShadow: 'var(--hud-number-shadow)',
  },
  tvSubStage: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    color: 'var(--hud-orange)',
  },
  /** Bottom-left, clear of the progress box and the top-right column. */
  debugMenu: { position: 'absolute', left: 12, bottom: 12, maxWidth: 360, whiteSpace: 'normal' },
  debugRow: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  heading: { fontSize: 12, marginBottom: 4, color: 'var(--hud-pink-light)' },
  info: { fontSize: 13 },
  /** Primary button: sunset gradient with ink text. */
  actionButton: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontFamily: 'inherit',
    fontWeight: 'bold',
    fontSize: 13,
    padding: '4px 8px',
    color: 'var(--hud-ink)',
    textShadow: 'none',
    background: 'var(--hud-sunset)',
    border: '2px solid var(--hud-pink-light)',
    borderRadius: 'var(--hud-radius)',
    boxShadow: 'var(--hud-button-glow)',
    cursor: 'pointer',
  },
  /** Not enough tokens: dimmed, but still clickable so the game can reject it. */
  actionButtonDim: {
    background: 'var(--hud-dusk-mid)',
    color: 'var(--hud-text-locked)',
    border: '2px solid var(--hud-text-locked)',
    boxShadow: 'none',
    opacity: 0.8,
  },
  keyHint: {
    fontSize: 11,
    padding: '0 4px',
    color: 'var(--hud-text)',
    background: 'var(--hud-ink)',
    border: '1px solid var(--hud-aqua)',
    borderRadius: 2,
  },
  stageRow: { display: 'flex', gap: 6, marginBottom: 2 },
  stageDone: { color: 'var(--hud-aqua)' },
  stageCurrent: { color: 'var(--hud-orange)' },
  stageLocked: { color: 'var(--hud-text-locked)' },
  track: {
    height: 10,
    margin: '6px 0',
    background: 'var(--hud-ink)',
    border: '2px solid var(--hud-aqua)',
    borderRadius: 2,
  },
  fill: { height: '100%', background: 'var(--hud-sunset)' },
} as const satisfies Record<string, CSSProperties>
