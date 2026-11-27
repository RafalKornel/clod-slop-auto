import { sweepFraction, sweepLeadAngle } from '../core'
import type { Charging, Spin, Swing, Vec2 } from '../core'

/** Points along a drawn whip, from the hand (first) to the tip (last). */
export type Rope = readonly Vec2[]

/** Segments a rope is drawn with. More is smoother. */
export const ROPE_SEGMENTS = 16

/** Share of a lash the hand runs ahead of the tip: the bigger, the more the rope curls behind it. */
const LASH_LAG = 0.22
/** Share of a turn the hand runs ahead of the tip in a spin. */
const SPIN_LAG_TURNS = 0.14
/** Peak sideways ripple along the rope, in radians, at the start of a lash. Fades out by the end. */
const RIPPLE = 0.16
/** Ripple waves along the rope, and how fast they travel towards the tip. */
const RIPPLE_WAVES = 1.5
const RIPPLE_SPEED = 3
/** The hand sits this far from the player's centre, as a share of the reach. */
const HAND_SHARE = 0.18

/**
 * How far the rope is stretched out at lash `progress`, as a share of the reach: it shoots out
 * from 60% to full length fast, snaps a little past full at the crack, then sags back as it fades.
 */
export function lashExtension(progress: number): number {
  const p = Math.min(Math.max(progress, 0), 1)
  if (p < 0.2) return 0.6 + 0.4 * sweepFraction(p / 0.2)
  if (p < 0.5) return 1 + 0.05 * Math.sin(((p - 0.2) / 0.3) * Math.PI)
  return 1 - 0.18 * ((p - 0.5) / 0.5) ** 2
}

/** A point at `angle` and `radius` around `origin`. */
function polar(origin: Vec2, angle: number, radius: number): Vec2 {
  return { x: origin.x + Math.cos(angle) * radius, y: origin.y + Math.sin(angle) * radius }
}

/**
 * Builds a rope from the hand to the tip. `angleAt(s)` is the direction from `origin` of the point
 * a share `s` along the rope (0 hand, 1 tip); points sit at evenly growing radii out to `reach`.
 */
function ropeOf(origin: Vec2, reach: number, angleAt: (s: number) => number): Rope {
  const hand = reach * HAND_SHARE
  const points: Vec2[] = []
  for (let index = 0; index <= ROPE_SEGMENTS; index += 1) {
    const s = index / ROPE_SEGMENTS
    points.push(polar(origin, angleAt(s), hand + (reach - hand) * s))
  }
  return points
}

/** The sideways ripple at share `s` along the rope at `progress`, fading out over the lash. */
function ripple(s: number, progress: number): number {
  const envelope = Math.sin(Math.PI * s) * (1 - progress)
  return RIPPLE * envelope * Math.sin(2 * Math.PI * (s * RIPPLE_WAVES - progress * RIPPLE_SPEED))
}

/**
 * The rope of a lash. The tip follows the game's leading edge exactly (so what is drawn is what
 * hits); the hand runs ahead, so the rope curls behind it and straightens as the tip snaps through.
 */
export function lashRope(origin: Vec2, swing: Swing): Rope {
  const { startAngle, arcWidth, direction, progress } = swing
  const reach = swing.range * lashExtension(progress)
  return ropeOf(origin, reach, (s) => {
    const ahead = Math.min(1, progress + LASH_LAG * (1 - s))
    const angle = sweepLeadAngle(startAngle, arcWidth, direction, sweepFraction(ahead))
    return angle + direction * ripple(s, progress)
  })
}

/** Where a lash's tip is at `progress`: the end of `lashRope`, cheaper. */
export function lashTip(origin: Vec2, swing: Swing, progress: number): Vec2 {
  const angle = sweepLeadAngle(swing.startAngle, swing.arcWidth, swing.direction, sweepFraction(progress))
  return polar(origin, angle, swing.range * lashExtension(progress))
}

/** Angle of a spin's leading edge (the tip) at `progress`. */
export function spinTipAngle(spin: Spin, progress: number): number {
  return spin.startAngle + Math.PI * 2 * spin.turns * sweepFraction(progress)
}

/** The rope of a spin: fully stretched, the hand a little ahead so the rope sweeps in a curve. */
export function spinRope(origin: Vec2, spin: Spin): Rope {
  const tip = spinTipAngle(spin, spin.progress)
  return ropeOf(origin, spin.range, (s) => tip + Math.PI * 2 * SPIN_LAG_TURNS * (1 - s))
}

/** Turns per second the coiled whip circles overhead: starts slow and speeds up the longer it is held. */
function coilTurns(seconds: number): number {
  return seconds * 1.2 + seconds * seconds * 1.4
}

/**
 * The whip coiled and twirling over the Maestro while charging: a short rope circling at `reach`,
 * faster the longer it is held, curling behind its own tip.
 */
export function chargeRope(origin: Vec2, charge: Charging, reach: number): Rope {
  const tip = Math.PI * 2 * coilTurns(charge.seconds) - Math.PI / 2
  return ropeOf(origin, reach, (s) => tip + 1.4 * (1 - s))
}
