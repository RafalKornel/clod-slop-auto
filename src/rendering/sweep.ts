import { sweepFraction, sweepLeadAngle } from '../core'
import type { Spin, Swing, Vec2 } from '../core'
import type { DrawCommand } from './draw-command'
import { LOOK, SWEEP_RGB } from './palette'

export type { Swing } from '../core'

export type SweepGeometry = {
  /** Where the arc begins (the trailing end of the swing). */
  readonly startAngle: number
  /** The leading edge, which moves from `startAngle` across the arc. */
  readonly leadAngle: number
  /** How far the sweep reaches: the whip's range, the same as what the game hits. */
  readonly reach: number
  /** 1 while the swing is fresh, fading to 0 at the end. */
  readonly fade: number
}

const TRAIL_SLICES = 6
const FADE_START = 0.55

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

/** Pure arc geometry for a swing at its current progress. */
export function sweepGeometry(swing: Swing): SweepGeometry {
  const t = clamp01(swing.progress)
  const { startAngle } = swing
  return {
    startAngle,
    leadAngle: sweepLeadAngle(startAngle, swing.arcWidth, swing.direction, sweepFraction(swing.progress)),
    reach: swing.range,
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
  const slices = trailWedges(origin, reach, startAngle, leadAngle, fade)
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

/**
 * Wedge slices from `from` to the edge at `lead`: older slices (near `from`) are fainter, newer
 * ones near the edge are strong. Each slice runs towards larger angles, whichever way the edge moves.
 */
function trailWedges(origin: Vec2, reach: number, from: number, lead: number, fade: number): DrawCommand[] {
  const span = lead - from
  const slices: DrawCommand[] = []
  for (let index = 0; index < TRAIL_SLICES; index += 1) {
    const alpha = fade * (0.08 + 0.42 * ((index + 1) / TRAIL_SLICES))
    const a = from + (span * index) / TRAIL_SLICES
    const b = from + (span * (index + 1)) / TRAIL_SLICES
    slices.push({
      kind: 'wedge',
      center: origin,
      radius: reach,
      startAngle: Math.min(a, b),
      endAngle: Math.max(a, b),
      color: rgba(alpha),
    })
  }
  return slices
}

/** Share of a turn the sweep look's trail covers behind a spin's edge. */
const SPIN_TRAIL = 1.4

/** The sweep look of a spin: a wedge trail chasing the edge round, fading out at the end. */
export function spinSweepCommands(origin: Vec2, spin: Spin, leadAngle: number): readonly DrawCommand[] {
  const fade = spin.progress < FADE_START ? 1 : clamp01((1 - spin.progress) / (1 - FADE_START))
  if (fade <= 0) return []
  const tip = {
    x: origin.x + Math.cos(leadAngle) * spin.range,
    y: origin.y + Math.sin(leadAngle) * spin.range,
  }
  return [
    ...trailWedges(origin, spin.range, leadAngle - SPIN_TRAIL, leadAngle, fade),
    { kind: 'line', from: origin, to: tip, width: LOOK.whipWidth, color: rgba(fade) },
    { kind: 'circle', center: tip, radius: 3, color: rgba(fade) },
  ]
}
