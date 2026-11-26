import type { Player, Vec2 } from '../core'
import type { DrawCommand } from './draw-command'
import { LOOK, SWEEP_RGB } from './palette'

export type Swing = Extract<Player['whip'], { readonly kind: 'swinging' }>

export type SweepGeometry = {
  /** Where the arc begins (the trailing end of the swing). */
  readonly startAngle: number
  /** The leading edge, which moves from `startAngle` across the arc. */
  readonly leadAngle: number
  /** How far the sweep reaches now, up to the whip's range. */
  readonly reach: number
  /** 1 while the swing is fresh, fading to 0 at the end. */
  readonly fade: number
}

const TRAIL_SLICES = 6
/** The swing is full length after this share of its progress. */
const REACH_GROWTH = 0.25
const FADE_START = 0.55

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

/** Fast start, slow finish: the edge snaps across and settles. */
function easeOut(t: number): number {
  return 1 - (1 - t) * (1 - t)
}

/** Pure arc geometry for a swing at its current progress. */
export function sweepGeometry(swing: Swing): SweepGeometry {
  const t = clamp01(swing.progress)
  const startAngle = swing.aimAngle - swing.arcWidth / 2
  return {
    startAngle,
    leadAngle: startAngle + swing.arcWidth * easeOut(t),
    reach: swing.range * (0.5 + 0.5 * clamp01(t / REACH_GROWTH)),
    fade: t < FADE_START ? 1 : clamp01((1 - t) / (1 - FADE_START)),
  }
}

function rgba(alpha: number): string {
  const { r, g, b } = SWEEP_RGB
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`
}

/** A filled wedge trail ending in a bright leading edge. Empty once fully faded. */
export function sweepCommands(origin: Vec2, swing: Swing): readonly DrawCommand[] {
  const { startAngle, leadAngle, reach, fade } = sweepGeometry(swing)
  if (fade <= 0) return []
  const span = leadAngle - startAngle
  const slices: DrawCommand[] = []
  for (let index = 0; index < TRAIL_SLICES; index += 1) {
    // Older slices (near the start) are fainter, newer ones near the edge are strong.
    const alpha = fade * (0.08 + 0.42 * ((index + 1) / TRAIL_SLICES))
    slices.push({
      kind: 'wedge',
      center: origin,
      radius: reach,
      startAngle: startAngle + (span * index) / TRAIL_SLICES,
      endAngle: startAngle + (span * (index + 1)) / TRAIL_SLICES,
      color: rgba(alpha),
    })
  }
  const tip = {
    x: origin.x + Math.cos(leadAngle) * reach,
    y: origin.y + Math.sin(leadAngle) * reach,
  }
  return [
    ...slices,
    { kind: 'line', from: origin, to: tip, width: LOOK.whipWidth, color: rgba(fade) },
    { kind: 'circle', center: tip, radius: 3, color: rgba(fade) },
  ]
}
