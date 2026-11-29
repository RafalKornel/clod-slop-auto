import type { CSSProperties } from 'react'

/** How far the knob travels from the centre. The stick is twice this across. */
export const STICK_RADIUS = 60

const SIZE = STICK_RADIUS * 2
const KNOB = 52
const WHIP = 88
const INTERACT = 72

/** Distance from a screen edge, past a phone's notch and home bar. */
function fromEdge(side: 'left' | 'right' | 'top' | 'bottom', px: number): string {
  return `calc(${px}px + env(safe-area-inset-${side}, 0px))`
}

const circle: CSSProperties = {
  position: 'absolute',
  boxSizing: 'border-box',
  borderRadius: '50%',
}

/**
 * On-screen controls in the plain HUD's look: no fill or border, only soft round shadows and
 * outlined text. The joystick is a dark shadow like a button's, with a pink one as its knob.
 */
export const touchStyles = {
  /** The part of the screen where a finger starts the joystick. */
  stickArea: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    width: '45%',
    height: '55%',
    pointerEvents: 'auto',
    touchAction: 'none',
  },
  stick: {
    ...circle,
    width: SIZE,
    height: SIZE,
    // Keeps the backing behind this stick's knob only.
    isolation: 'isolate',
    pointerEvents: 'none',
  },
  /** Untouched: faint, in the corner. */
  stickResting: {
    left: fromEdge('left', 20),
    bottom: fromEdge('bottom', 20),
    opacity: 0.55,
  },
  stickKnob: {
    ...circle,
    left: (SIZE - KNOB) / 2,
    top: (SIZE - KNOB) / 2,
    width: KNOB,
    height: KNOB,
    background: 'var(--hud-pink)',
    filter: 'blur(6px)',
  },
  button: {
    ...circle,
    padding: 0,
    fontFamily: 'inherit',
    fontSize: 13,
    fontWeight: 'bold',
    color: 'var(--hud-text)',
    textShadow: 'var(--hud-outline-shadow)',
    background: 'transparent',
    border: 'none',
    // Keeps the backing behind this button's label only.
    isolation: 'isolate',
    pointerEvents: 'auto',
    touchAction: 'none',
    cursor: 'pointer',
  },
  /** Not enough tokens: pink text, like the price of such an action. */
  buttonDim: { color: 'var(--hud-pink-light)' },
  /** A blurred shadow with no edge, like the HUD column's backing but solid, so darker. */
  backing: {
    position: 'absolute',
    inset: 0,
    borderRadius: '50%',
    zIndex: -1,
    background: 'var(--hud-ink)',
    filter: 'blur(8px)',
    pointerEvents: 'none',
  },
  backingLit: { background: 'var(--hud-pink)' },
  whip: {
    right: fromEdge('right', 20),
    bottom: fromEdge('bottom', 24),
    width: WHIP,
    height: WHIP,
    fontSize: 16,
  },
  /** Interact and Next: up and left of the whip, clear of the joystick. */
  interact: {
    right: fromEdge('right', 76),
    bottom: fromEdge('bottom', 124),
    width: INTERACT,
    height: INTERACT,
  },
  /** Small, top left, clear of the HUD column. */
  debugButton: {
    position: 'absolute',
    left: fromEdge('left', 8),
    top: fromEdge('top', 8),
    width: 40,
    height: 32,
    padding: 0,
    fontFamily: 'inherit',
    fontSize: 11,
    color: 'var(--hud-text)',
    textShadow: 'var(--hud-outline-shadow)',
    background: 'transparent',
    border: 'none',
    isolation: 'isolate',
    pointerEvents: 'auto',
    touchAction: 'manipulation',
  },
  /** The pause menu button: drawn like `debugButton`, placed beside it. */
  menuButton: {
    left: fromEdge('left', 52),
  },
} as const satisfies Record<string, CSSProperties>
