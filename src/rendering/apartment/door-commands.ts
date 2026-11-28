import type { Rect } from '../../core'
import type { DrawCommand } from '../draw-command'
import { APARTMENT_COLORS } from './apartment-colors'
import { axisRect } from './axis-rect'
import { INTERIOR_WALL } from './rooms'
import type { Door } from './walls'

/** Thickness of a door leaf. */
const LEAF = 5
/** Stair steps: how many, how deep each one is, and the distance from one to the next. */
const STEP_COUNT = 3
const STEP_DEPTH = 8
const STEP_PITCH = 9

/** A box of `fill` wood with a dark outline and, if `lit`, a light top edge. */
function woodBox(bounds: Rect, fill: string, lit: boolean): readonly DrawCommand[] {
  const inner = { x: bounds.x + 1, y: bounds.y + 1, width: bounds.width - 2, height: bounds.height - 2 }
  const box: DrawCommand[] = [
    { kind: 'rect', bounds, color: APARTMENT_COLORS.outline },
    { kind: 'rect', bounds: inner, color: fill },
  ]
  if (lit) box.push({ kind: 'rect', bounds: { ...inner, height: 2 }, color: APARTMENT_COLORS.woodLight })
  return box
}

/** The door leaf swung open 90 degrees: it starts at the wall face and points into the room. */
export function doorLeafBounds(door: Door, hinge: 'from' | 'to', swing: 1 | -1): Rect {
  const length = door.to - door.from - INTERIOR_WALL
  const along = hinge === 'from' ? door.from : door.to - LEAF
  const across = swing > 0 ? door.at + INTERIOR_WALL / 2 : door.at - INTERIOR_WALL / 2 - length
  return axisRect(door.axis, along, LEAF, across, length)
}

/** Wooden steps across the gap, going down towards larger coordinates from the wall line. */
export function stairStepBounds(door: Door): readonly Rect[] {
  return Array.from({ length: STEP_COUNT }, (_, index) =>
    axisRect(door.axis, door.from, door.to - door.from, door.at - STEP_DEPTH / 2 + index * STEP_PITCH, STEP_DEPTH),
  )
}

/** What fills a door gap: an open door leaf or a short flight of stairs. */
export function doorCommands(door: Door): readonly DrawCommand[] {
  switch (door.look.kind) {
    case 'leaf':
      // Light wood, so the leaf shows on wooden floors too.
      return woodBox(doorLeafBounds(door, door.look.hinge, door.look.swing), APARTMENT_COLORS.woodLight, false)
    case 'stairs':
      return stairStepBounds(door).flatMap((step) => woodBox(step, APARTMENT_COLORS.wood, true))
  }
}
