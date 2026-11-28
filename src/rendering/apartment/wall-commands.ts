import { postSide, wallSegments } from '../../core'
import type { Opening, Rect, WallLine } from '../../core'
import type { DrawCommand } from '../draw-command'
import { APARTMENT_COLORS } from './apartment-colors'
import { axisRect } from './axis-rect'

/** Width of the light trim along each face of a wall. */
const TRIM = 2

/** The wall band in `color`, shrunk by `inset` on both faces. */
function band(segment: WallLine, inset: number, color: string): DrawCommand {
  return {
    kind: 'rect',
    bounds: axisRect(
      segment.axis,
      segment.from,
      segment.to - segment.from,
      segment.at - segment.thickness / 2 + inset,
      segment.thickness - inset * 2,
    ),
    color,
  }
}

function square(x: number, y: number, side: number): Rect {
  return { x, y, width: side, height: side }
}

/**
 * A square post cap, a little wider than the wall (`postSide`, the size collision uses), on each
 * end of a segment: an outline, then a bevel lit from the top-left (shade on the whole inside,
 * light on the top-left part, face in the middle).
 */
function postCommands(segment: WallLine): readonly DrawCommand[] {
  const side = postSide(segment.thickness)
  return [segment.from, segment.to].flatMap((end): DrawCommand[] => {
    const box = axisRect(segment.axis, end - side / 2, side, segment.at - side / 2, side)
    const inner = side - 2
    return [
      { kind: 'rect', bounds: box, color: APARTMENT_COLORS.outline },
      { kind: 'rect', bounds: square(box.x + 1, box.y + 1, inner), color: APARTMENT_COLORS.postShade },
      { kind: 'rect', bounds: square(box.x + 1, box.y + 1, inner - 1), color: APARTMENT_COLORS.postLight },
      { kind: 'rect', bounds: square(box.x + 2, box.y + 2, inner - 2), color: APARTMENT_COLORS.post },
    ]
  })
}

/**
 * Every wall, cut at the openings: first all light trims, then all dark cores, so that crossing
 * walls join cleanly, then a post cap at every end and doorway jamb.
 */
export function wallCommands(walls: readonly WallLine[], openings: readonly Opening[]): readonly DrawCommand[] {
  const segments = walls.flatMap((wall) => wallSegments(wall, openings))
  return [
    ...segments.map((segment) => band(segment, 0, APARTMENT_COLORS.wallTrim)),
    ...segments.map((segment) => band(segment, TRIM, APARTMENT_COLORS.wallCore)),
    ...segments.flatMap(postCommands),
  ]
}
