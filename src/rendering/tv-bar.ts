import type { Rect } from '../core'
import type { DrawCommand } from './draw-command'
import { COLORS } from './palette'

/** The pulse of the progress bar: where it is in its crossing, and how fast it runs (both 0..1). */
export type TvBarPulse = {
  readonly phase: number
  readonly speed: number
}

/** Width of one colour step of the gradient, in world units. */
const STEP = 1
/** The ink line around the bar. */
const BORDER = 0.5
/** The pulse's brightest point, and how far its light reaches from there as a part of the fill. */
const PULSE_STRENGTH = 0.55
const PULSE_HALF_WIDTH = 0.2

type Rgb = readonly [number, number, number]

function mix(from: Rgb, to: Rgb, share: number): Rgb {
  const channel = (a: number, b: number): number => Math.round(a + (b - a) * share)
  return [channel(from[0], to[0]), channel(from[1], to[1]), channel(from[2], to[2])]
}

/**
 * How much of the pulse's light falls on `position`, both parts of the filled width. The light
 * enters from the left of the fill and leaves on the right, as in the HUD's bar.
 */
function lightAt(position: number, pulse: TvBarPulse): number {
  if (pulse.speed <= 0) return 0
  const centre = pulse.phase * 2 - 0.5
  return PULSE_STRENGTH * Math.max(0, 1 - Math.abs(position - centre) / PULSE_HALF_WIDTH)
}

/**
 * The progress bar of the TV, looking like the HUD's: a blue to pink gradient over the whole bar,
 * uncovered up to `fraction`, with a light pulse crossing the filled part.
 */
export function tvBarCommands(bar: Rect, fraction: number, pulse: TvBarPulse): readonly DrawCommand[] {
  const filled = bar.width * fraction
  const steps = Array.from({ length: Math.ceil(filled / STEP) }, (_, index): DrawCommand => {
    const left = index * STEP
    const width = Math.min(STEP, filled - left)
    const middle = left + width / 2
    const base = mix(COLORS.tvBarFrom, COLORS.tvBarTo, middle / bar.width)
    const [r, g, b] = mix(base, COLORS.tvBarPulse, lightAt(middle / filled, pulse))
    return { kind: 'rect', bounds: { ...bar, x: bar.x + left, width }, color: `rgb(${r}, ${g}, ${b})` }
  })
  const border: Rect = {
    x: bar.x - BORDER,
    y: bar.y - BORDER,
    width: bar.width + BORDER * 2,
    height: bar.height + BORDER * 2,
  }
  return [{ kind: 'rect', bounds: border, color: COLORS.tvBarBack }, ...steps]
}
