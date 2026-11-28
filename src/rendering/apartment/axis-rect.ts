import type { Rect } from '../../core'
import type { Axis } from './walls'

/**
 * A rectangle described along a wall's axis: `along` and `length` run with the wall, `across`
 * and `depth` run across it. For a horizontal wall that is x/width and y/height; for a vertical
 * wall the other way round.
 */
export function axisRect(axis: Axis, along: number, length: number, across: number, depth: number): Rect {
  return axis === 'horizontal'
    ? { x: along, y: across, width: length, height: depth }
    : { x: across, y: along, width: depth, height: length }
}
