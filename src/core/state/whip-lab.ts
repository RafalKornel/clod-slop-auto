/**
 * How the whip is drawn, for A/B testing from the debug menu: the rope (#17), the old sweep wedge,
 * or both on top of each other.
 */
export type WhipLook = 'rope' | 'sweep' | 'both'

/**
 * Whip feel switches for A/B testing from the debug menu. They change only how hits look and feel
 * (drawing, freeze frames, screen shake), never the rules.
 */
export type WhipLab = {
  readonly look: WhipLook
  /** Freeze the game for a few frames when the whip lands a heavy hit. */
  readonly hitStop: boolean
  /** Shake the camera on heavy hits and spins. */
  readonly shake: boolean
}

export const DEFAULT_WHIP_LAB: WhipLab = { look: 'rope', hitStop: false, shake: true }
