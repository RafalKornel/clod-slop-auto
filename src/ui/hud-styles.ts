import type { CSSProperties } from 'react'

/**
 * HUD look: "Vice sunset" (docs/art/STYLE_GUIDE.md). Colours, edges and the font live as
 * `--hud-*` CSS variables in `src/index.css`; this file only references them.
 *
 * Type: 20px bold for the token count; 13px, bold only for the phase title, the
 * button label and price, the key hint and the locked title; 11px regular for all other secondary text.
 * Text is never faded with opacity: dim text uses `--hud-text-dim`.
 */
export const hudStyles = {
  root: {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    overflow: 'hidden',
    fontFamily: 'var(--hud-font)',
    fontWeight: 'normal',
    color: 'var(--hud-text)',
  },
  /**
   * A panel that takes pointer events. Only panels take them, never the root. It has no box of
   * its own: a caller adds one (the debug menu does), or sits inside the column box.
   */
  panel: {
    pointerEvents: 'auto',
    fontSize: 13,
    whiteSpace: 'nowrap',
  },
  /**
   * The top-right column: the Claude faces, the stat lines, the DMCA line and the interaction
   * panel, all inside one box that is as wide as its widest element. Its paint (background,
   * edge, glow) comes from `HudLook.block`, so it is plain in the plain style. Inherits
   * `pointer-events: none` from the root.
   */
  corner: {
    position: 'absolute',
    right: 12,
    top: 12,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: 0,
    boxSizing: 'border-box',
    padding: 12,
    fontSize: 13,
    lineHeight: 1.25,
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
    // The column's backing (`backing`) paints behind its text only, never over a neighbour.
    isolation: 'isolate',
  },
  /** Lines in the top-right column sit flush right. */
  alignRight: { textAlign: 'right' },
  /** A line too wide for its box is cut with an ellipsis, not spilled out of it. */
  clipped: { overflow: 'hidden', textOverflow: 'ellipsis' },
  /** Secondary text. */
  dimText: { color: 'var(--hud-text-dim)' },
  /** The token line: caption, count and income on one baseline, flush right. */
  tokens: {
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'baseline',
  },
  tokensCaption: { flexShrink: 0, fontSize: 13 },
  tokensCount: {
    flexShrink: 0,
    fontSize: 20,
    fontWeight: 'bold',
    lineHeight: 1,
    whiteSpace: 'pre',
    color: 'var(--hud-number)',
  },
  /** The income after the count, with its separator. Cut first when the line is too wide. */
  tokensRate: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    fontSize: 11,
    whiteSpace: 'pre',
    color: 'var(--hud-text-dim)',
  },
  /** The phase title, the first progress line under the bar. */
  progressTitle: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    fontSize: 13,
    fontWeight: 'bold',
  },
  /** The port progress bar. */
  progressBar: {
    position: 'relative',
    flexShrink: 0,
    height: 8,
    overflow: 'hidden',
    background: 'var(--hud-ink)',
    border: '1px solid var(--hud-ink)',
    borderRadius: 'var(--hud-radius)',
  },
  /** The gradient over the whole bar. `ProgressBar` clips it to the part done. */
  progressBarFill: { height: '100%', background: 'var(--hud-progress)' },
  /** Over the filled part only: `ProgressBar` sets its width. It clips the pulse. */
  progressBarPulseArea: { position: 'absolute', top: 0, bottom: 0, left: 0, overflow: 'hidden' },
  /** The light band, moved across the pulse area by `ProgressBar`. */
  progressBarPulse: {
    position: 'absolute',
    inset: 0,
    background: 'var(--hud-progress-pulse)',
  },
  subStage: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    fontSize: 11,
    color: 'var(--hud-text-dim)',
  },
  progressGroup: { position: 'relative' },
  /** Left of the progress lines, outside the column. */
  phaseNotice: {
    position: 'absolute',
    right: 'calc(100% + 16px)',
    top: -14,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    textAlign: 'right',
  },
  phaseNoticeTitle: { fontSize: 20, fontWeight: 'bold', color: 'var(--hud-number)' },
  phaseNoticeArrow: { overflow: 'visible' },
  /** What can be bought now, under the progress lines. */
  upgradeNotices: { marginTop: 10, textAlign: 'right' },
  upgradeNotice: { fontSize: 11, fontWeight: 'bold', color: 'var(--hud-pink-light)' },
  /** DMCA steal line: a warning colour, 2px under the progress lines. */
  warning: { fontSize: 11, color: 'var(--hud-pink-light)' },
  /**
   * The Claude face row, first in the top-right column. No box, like wanted stars, and filled
   * from the right. Inherits `pointer-events: none` from the root.
   */
  claudePanel: {
    display: 'flex',
    flexDirection: 'row-reverse',
    gap: 6,
  },
  claudeSlot: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 },
  /** The face and the red laid over it. */
  claudeIcon: { position: 'relative' },
  /** Over the face; the short transition softens it as an attack starts and stops. */
  claudeHurtOverlay: {
    position: 'absolute',
    inset: 0,
    width: 48,
    height: 48,
    transition: 'opacity 0.12s linear',
  },
  claudeFace: {
    display: 'block',
    width: 48,
    height: 48,
    filter: 'drop-shadow(1px 1px 0 var(--hud-ink))',
  },
  /** A frenzied face: its glow changes colour in step with the fading copy (`src/index.css`). */
  claudeFrenzy: {
    position: 'relative',
    animation: 'hud-claude-glow 1.2s ease-in-out infinite',
  },
  /** The blue face over the pink one, fading in and out. */
  claudeFrenzyOverlay: {
    position: 'absolute',
    inset: 0,
    width: 48,
    height: 48,
    animation: 'hud-claude-fade 1.2s ease-in-out infinite',
  },
  /** An empty slot: no shadow, dimmed by `HudLook.emptyFace`. */
  claudeFaceEmpty: { display: 'block', width: 48, height: 48 },
  claudePips: { display: 'flex', gap: 1, padding: 1, background: 'var(--hud-ink)' },
  claudePipsHidden: { display: 'flex', gap: 1, padding: 1, visibility: 'hidden' },
  claudePip: { width: 6, height: 6, background: 'var(--hud-dusk-mid)' },
  claudePipLit: { width: 6, height: 6, background: 'var(--hud-number)' },
  /** Space above the interaction panel. The divider line comes from `HudLook.divider`. */
  actions: { marginTop: 12, paddingTop: 10 },
  /** The TV panel is left aligned, except the percent and sub-stage, which centre. */
  tvPanel: { textAlign: 'left' },
  tvPercent: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 1.1,
    color: 'var(--hud-number)',
  },
  tvSubStage: { fontSize: 13, textAlign: 'center', color: 'var(--hud-text-dim)' },
  /**
   * A line flush right in the column: it takes its content's width and sits at the right edge.
   * Works in a flex column and in a block, so it is set on the line's own element.
   */
  rowEnd: { width: 'fit-content', maxWidth: '100%', marginLeft: 'auto' },
  /**
   * The soft backing behind the whole top-right column: one element, its first child, so the
   * darkness is even. Its paint is `HudLook.backing`. It follows the column's height and takes no
   * pointer events.
   */
  backing: {
    position: 'absolute',
    top: -4,
    right: -4,
    bottom: -4,
    left: -4,
    borderRadius: 28,
    zIndex: -1,
    pointerEvents: 'none',
  },
  /** Gaps between the column's lines. Each line's element takes its gap as a margin. */
  gapBelowFaces: { marginBottom: 12 },
  gapBelowTokens: { marginBottom: 10 },
  gapBelowBar: { marginBottom: 4 },
  gapBelowTitle: { marginBottom: 2 },
  gapAboveSteal: { marginTop: 2 },
  gapBelowHeading: { marginBottom: 4 },
  gapAboveCondition: { marginTop: 2 },
  gapBelowStage: { marginBottom: 2 },
  /** Bottom-left, clear of the top-right column. Always boxed, whatever the HUD style. */
  debugMenu: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    maxWidth: 360,
    whiteSpace: 'normal',
    padding: 8,
    background: 'var(--hud-panel-bg)',
    border: 'var(--hud-edge)',
    borderRadius: 'var(--hud-radius)',
    boxShadow: 'var(--hud-glow)',
    textShadow: 'var(--hud-text-shadow)',
  },
  debugRow: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  heading: { fontSize: 11, marginBottom: 4, color: 'var(--hud-text-dim)' },
  /** A heading in the top-right column. Its gap below is `gapBelowHeading`. */
  columnHeading: { fontSize: 11, color: 'var(--hud-text-dim)' },
  info: { fontSize: 11, color: 'var(--hud-text-dim)' },
  /** The first line of a locked upgrade. */
  lockedTitle: { fontSize: 13, fontWeight: 'bold', color: 'var(--hud-text-dim)' },
  /** The unlock condition under it: it may wrap. Its gap above is `gapAboveCondition`. */
  lockedCondition: {
    fontSize: 11,
    whiteSpace: 'normal',
    color: 'var(--hud-text-dim)',
  },
  /** Primary button: sunset gradient with ink text. Always boxed; the debug menu uses it. */
  actionButton: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontFamily: 'inherit',
    fontWeight: 'bold',
    fontSize: 13,
    padding: '6px 8px',
    color: 'var(--hud-ink)',
    textShadow: 'none',
    background: 'var(--hud-sunset)',
    border: 'none',
    borderRadius: 'var(--hud-radius)',
    boxShadow: 'var(--hud-button-glow)',
    cursor: 'pointer',
  },
  /** The column's buttons fill its width. The debug menu's buttons do not. */
  actionFill: { width: '100%' },
  /** Not enough tokens: dimmed, but still clickable so the game can reject it. */
  actionButtonDim: {
    background: 'var(--hud-dusk-mid)',
    color: 'var(--hud-text)',
    boxShadow: 'none',
  },
  /** The text of an action button: the label and price line, then the detail line under it. */
  buttonText: { display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0, textAlign: 'left' },
  buttonLine: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 },
  buttonLabel: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' },
  buttonPrice: { flexShrink: 0 },
  /** The price of an action the player cannot afford: pink, to show what is missing. */
  buttonPriceDim: { color: 'var(--hud-pink-light)' },
  buttonDetail: {
    minWidth: 0,
    marginTop: 2,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    fontSize: 11,
    fontWeight: 'normal',
  },
  /** The E key, drawn as a solid keycap with a darker bottom edge. */
  keyHint: {
    flexShrink: 0,
    fontSize: 13,
    fontWeight: 'bold',
    padding: '1px 7px',
    color: 'var(--hud-ink)',
    textShadow: 'none',
    background: 'var(--hud-text)',
    borderRadius: 'var(--hud-radius)',
    boxShadow: '0 3px 0 var(--hud-text-locked), 0 0 0 1px var(--hud-ink)',
  },
  /** The key of an action the player cannot afford. */
  keyHintDim: { background: 'var(--hud-text-locked)', boxShadow: '0 0 0 1px var(--hud-ink)' },
  /** TV stage rows: done and locked are dim, the current one is bold and primary. */
  stageRow: { display: 'flex', gap: 6 },
  stageDone: { fontSize: 11, color: 'var(--hud-text-dim)' },
  stageCurrent: { fontSize: 13, fontWeight: 'bold', color: 'var(--hud-text)' },
  stageLocked: { fontSize: 11, color: 'var(--hud-text-dim)' },
  milestoneDone: { fontSize: 11, color: 'var(--hud-text)' },
  milestoneLocked: { fontSize: 11, color: 'var(--hud-text-dim)' },
  track: {
    height: 8,
    margin: '6px 0',
    background: 'var(--hud-ink)',
    border: '2px solid var(--hud-aqua)',
    borderRadius: 2,
  },
  fill: { height: '100%', background: 'var(--hud-sunset)' },
} as const satisfies Record<string, CSSProperties>

/** The two looks of the HUD. Same layout in both: only paint, text shadow and dimming differ. */
export type HudStyle = 'boxed' | 'plain'

/** Paint of the HUD parts in one style. Merged over the base styles above. */
export type HudLook = {
  /** The top-right column box, around all of its elements. Its text shadow is inherited. */
  readonly block: CSSProperties
  /** Text shadow of the token count and the TV percent. */
  readonly number: CSSProperties
  /** Action buttons, affordable. */
  readonly button: CSSProperties
  /** Action buttons when the player lacks the tokens. */
  readonly buttonDim: CSSProperties
  /** The line above the interaction panel. Plain keeps the same space, unseen. */
  readonly divider: CSSProperties
  /** An empty Claude face slot. */
  readonly emptyFace: CSSProperties
  /** An empty Claude face slot whose desk is waiting: whiter, so it stands out. */
  readonly openFace: CSSProperties
  /** The soft backing behind the top-right column (`hudStyles.backing`). Hidden in boxed. */
  readonly backing: CSSProperties
}

/**
 * Plain keeps the column's 2px edge as a transparent border, so it keeps its size. The strong
 * outline (`--hud-outline-shadow`) keeps the text readable over the game view.
 */
export const HUD_LOOKS: Readonly<Record<HudStyle, HudLook>> = {
  boxed: {
    block: {
      background: 'var(--hud-panel-bg)',
      border: 'var(--hud-edge)',
      borderRadius: 'var(--hud-radius)',
      boxShadow: 'var(--hud-glow)',
    },
    number: { textShadow: 'var(--hud-number-shadow)' },
    button: {},
    buttonDim: hudStyles.actionButtonDim,
    divider: { borderTop: '1px solid var(--hud-divider)' },
    emptyFace: { opacity: 0.3 },
    openFace: { opacity: 0.7, filter: 'brightness(1.7)' },
    backing: { display: 'none' },
  },
  plain: {
    block: {
      background: 'transparent',
      border: '2px solid transparent',
      borderRadius: 'var(--hud-radius)',
      boxShadow: 'none',
      textShadow: 'var(--hud-outline-shadow)',
    },
    number: { textShadow: 'var(--hud-outline-shadow)' },
    button: {
      background: 'transparent',
      padding: '6px 0',
      boxShadow: 'none',
      color: 'var(--hud-text)',
      textShadow: 'var(--hud-outline-shadow)',
    },
    buttonDim: {},
    divider: { borderTop: '1px solid transparent' },
    emptyFace: { opacity: 0.45 },
    openFace: { opacity: 0.85, filter: 'brightness(1.7)' },
    backing: {
      background: 'var(--hud-backing)',
      filter: 'blur(10px)',
    },
  },
}
