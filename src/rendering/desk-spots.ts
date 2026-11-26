import type { DeskSpot } from '../core'
import type { DrawCommand } from './draw-command'
import { dashedOutlineCommands } from './outline'
import { COLORS, LOOK } from './palette'

/** An empty place where a desk can be bought: a faint ghost desk with a dashed outline. */
export function deskSpotCommands(spot: DeskSpot): readonly DrawCommand[] {
  return [
    { kind: 'rect', bounds: spot.bounds, color: COLORS.spotFill },
    ...dashedOutlineCommands(
      spot.bounds,
      LOOK.dashLength,
      LOOK.dashGap,
      LOOK.outlineThickness,
      COLORS.spotOutline,
    ),
  ]
}
