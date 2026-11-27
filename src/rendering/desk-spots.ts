import { isDeskSpotOpen } from '../core'
import type { DeskSpot, PortProgress, Rect } from '../core'
import type { DrawCommand } from './draw-command'
import { dashedOutlineCommands } from './outline'
import { COLORS, LOOK } from './palette'

/** A small padlock in the middle of `bounds`: a shackle above a body. */
function padlockCommands({ x, y, width, height }: Rect): readonly DrawCommand[] {
  const centerX = x + width / 2
  const centerY = y + height / 2
  const color = COLORS.lockedSpotMark
  return [
    { kind: 'rect', bounds: { x: centerX - 4, y: centerY - 7, width: 8, height: 2 }, color },
    { kind: 'rect', bounds: { x: centerX - 4, y: centerY - 5, width: 2, height: 4 }, color },
    { kind: 'rect', bounds: { x: centerX + 2, y: centerY - 5, width: 2, height: 4 }, color },
    { kind: 'rect', bounds: { x: centerX - 6, y: centerY - 1, width: 12, height: 8 }, color },
  ]
}

/**
 * An empty desk spot. Open (can be bought): a faint ghost desk with a dashed outline.
 * Locked: a dim patch with a padlock and no outline.
 */
export function deskSpotCommands(spot: DeskSpot, progress: PortProgress): readonly DrawCommand[] {
  if (!isDeskSpotOpen(spot, progress)) {
    return [
      { kind: 'rect', bounds: spot.bounds, color: COLORS.lockedSpotFill },
      ...padlockCommands(spot.bounds),
    ]
  }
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
