import type { Rect } from '../core'
import type { DrawCommand } from './draw-command'

/** A solid outline of four thin rects, drawn just outside `bounds` grown by `grow`. */
export function outlineCommands(
  bounds: Rect,
  grow: number,
  thickness: number,
  color: string,
): readonly DrawCommand[] {
  const x = bounds.x - grow
  const y = bounds.y - grow
  const width = bounds.width + grow * 2
  const height = bounds.height + grow * 2
  return [
    { kind: 'rect', bounds: { x, y, width, height: thickness }, color },
    { kind: 'rect', bounds: { x, y: y + height - thickness, width, height: thickness }, color },
    { kind: 'rect', bounds: { x, y: y + thickness, width: thickness, height: height - thickness * 2 }, color },
    {
      kind: 'rect',
      bounds: { x: x + width - thickness, y: y + thickness, width: thickness, height: height - thickness * 2 },
      color,
    },
  ]
}

function dashesAlong(length: number, dash: number, gap: number): readonly (readonly [number, number])[] {
  const dashes: [number, number][] = []
  for (let at = 0; at < length; at += dash + gap) dashes.push([at, Math.min(dash, length - at)])
  return dashes
}

/** A dashed outline along the edges of `bounds`. */
export function dashedOutlineCommands(
  bounds: Rect,
  dash: number,
  gap: number,
  thickness: number,
  color: string,
): readonly DrawCommand[] {
  const horizontal = dashesAlong(bounds.width, dash, gap)
  const vertical = dashesAlong(bounds.height, dash, gap)
  const bottom = bounds.y + bounds.height - thickness
  const right = bounds.x + bounds.width - thickness
  return [
    ...horizontal.flatMap(([at, length]): DrawCommand[] => [
      { kind: 'rect', bounds: { x: bounds.x + at, y: bounds.y, width: length, height: thickness }, color },
      { kind: 'rect', bounds: { x: bounds.x + at, y: bottom, width: length, height: thickness }, color },
    ]),
    ...vertical.flatMap(([at, length]): DrawCommand[] => [
      { kind: 'rect', bounds: { x: bounds.x, y: bounds.y + at, width: thickness, height: length }, color },
      { kind: 'rect', bounds: { x: right, y: bounds.y + at, width: thickness, height: length }, color },
    ]),
  ]
}
