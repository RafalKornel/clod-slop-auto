import type { DrumKit } from '../core'
import type { DrawCommand } from './draw-command'
import { COLORS } from './palette'

/**
 * A placeholder drum kit seen from above: a bass drum in the middle, a drum on
 * each side and a cymbal in each top corner. Everything stays inside the bounds.
 */
export function drumKitCommands(kit: DrumKit): readonly DrawCommand[] {
  const { x, y, width, height } = kit.bounds
  const unit = Math.min(width / 8, height / 5)
  const circle = (across: number, down: number, radius: number, color: string): DrawCommand => ({
    kind: 'circle',
    center: { x: x + width * across, y: y + height * down },
    radius: unit * radius,
    color,
  })
  const drum = (across: number, down: number, radius: number): readonly DrawCommand[] => [
    circle(across, down, radius, COLORS.drumShell),
    circle(across, down, radius * 0.7, COLORS.drumHead),
  ]
  return [
    { kind: 'rect', bounds: kit.bounds, color: COLORS.drumRug },
    ...drum(0.5, 0.45, 2),
    ...drum(0.2, 0.68, 1.3),
    ...drum(0.8, 0.68, 1.3),
    circle(0.16, 0.26, 1.2, COLORS.cymbal),
    circle(0.84, 0.26, 1.2, COLORS.cymbal),
  ]
}
