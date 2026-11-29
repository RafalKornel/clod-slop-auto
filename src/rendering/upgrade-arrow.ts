import type { Rect, Vec2 } from '../core'
import type { DrawCommand } from './draw-command'
import { COLORS } from './palette'

/** The arrow's blocks, from the middle of its tip: a head widening downwards over a stem. */
const BLOCKS: readonly Rect[] = [
  { x: -1, y: 0, width: 2, height: 2 },
  { x: -3, y: 2, width: 6, height: 2 },
  { x: -5, y: 4, width: 10, height: 2 },
  { x: -2, y: 6, width: 4, height: 4 },
]

const EDGE = 1

/** A small up arrow with a dark edge, its tip at `tip`: marks what can be upgraded. */
export function upgradeArrowCommands(tip: Vec2): readonly DrawCommand[] {
  const blocks = (grow: number, color: string): readonly DrawCommand[] =>
    BLOCKS.map(({ x, y, width, height }) => ({
      kind: 'rect',
      bounds: {
        x: tip.x + x - grow,
        y: tip.y + y - grow,
        width: width + grow * 2,
        height: height + grow * 2,
      },
      color,
    }))
  // The whole edge goes under the whole fill, so no edge cuts across the arrow.
  return [...blocks(EDGE, COLORS.upgradeArrowEdge), ...blocks(0, COLORS.upgradeArrow)]
}
