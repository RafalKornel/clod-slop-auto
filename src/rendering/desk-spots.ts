import { isDeskSpotOpen } from '../core'
import type { DeskSpot, PortProgress } from '../core'
import type { DrawCommand } from './draw-command'
import { dashedOutlineCommands } from './outline'
import { COLORS, LOOK } from './palette'

/**
 * An empty place where a desk can be bought: a faint ghost desk with a dashed outline.
 * A locked spot is not drawn at all.
 */
export function deskSpotCommands(spot: DeskSpot, progress: PortProgress): readonly DrawCommand[] {
  if (!isDeskSpotOpen(spot, progress)) return []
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
