import type { Opening, Rect } from '../../core'
import type { DrawCommand } from '../draw-command'
import { APARTMENT_COLORS } from './apartment-colors'
import { axisRect } from './axis-rect'

/** Stair steps: how many, how deep each one is, and the distance from one to the next. */
const STEP_COUNT = 3
const STEP_DEPTH = 8
const STEP_PITCH = 9

/** A wooden step: a dark outline, the wood and a light top edge. */
function stepCommands(bounds: Rect): readonly DrawCommand[] {
  const inner = { x: bounds.x + 1, y: bounds.y + 1, width: bounds.width - 2, height: bounds.height - 2 }
  return [
    { kind: 'rect', bounds, color: APARTMENT_COLORS.outline },
    { kind: 'rect', bounds: inner, color: APARTMENT_COLORS.wood },
    { kind: 'rect', bounds: { ...inner, height: 2 }, color: APARTMENT_COLORS.woodLight },
  ]
}

/** Wooden steps across the gap, going down from its line towards `down`. */
export function stairStepBounds(opening: Opening, down: 1 | -1): readonly Rect[] {
  const first = opening.at - STEP_DEPTH / 2
  return Array.from({ length: STEP_COUNT }, (_, index) =>
    axisRect(opening.axis, opening.from, opening.to - opening.from, first + down * index * STEP_PITCH, STEP_DEPTH),
  )
}

/** What fills an opening: a short flight of stairs, or nothing for a plain doorway. */
export function openingCommands(opening: Opening): readonly DrawCommand[] {
  switch (opening.look.kind) {
    case 'open':
      return []
    case 'stairs':
      return stairStepBounds(opening, opening.look.down).flatMap(stepCommands)
  }
}
