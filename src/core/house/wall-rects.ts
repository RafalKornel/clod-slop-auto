import type { Rect } from '../math/rect'
import { postSide, type HouseLayout, type WallLine } from './house'
import { wallSegments } from './wall-segments'

function lineRect(line: WallLine, overhangAlong: number, depth: number): Rect {
  const along = line.from - overhangAlong
  const length = line.to - line.from + overhangAlong * 2
  const across = line.at - depth / 2
  return line.axis === 'horizontal'
    ? { x: along, y: across, width: length, height: depth }
    : { x: across, y: along, width: depth, height: length }
}

/**
 * The rectangles that block movement, one per wall or railing piece left after cutting out the
 * openings. A wall piece blocks its post caps too: the post's size across the whole piece, and half
 * a post beyond each end (so a doorway is `postSide` narrower than its gap). A railing blocks its
 * band.
 */
export function wallRects(house: HouseLayout): readonly Rect[] {
  const walls = house.walls.flatMap((wall) => wallSegments(wall, house.openings))
  const railings = house.railings.flatMap((railing) => wallSegments(railing, house.openings))
  return [
    ...walls.map((piece) => lineRect(piece, postSide(piece.thickness) / 2, postSide(piece.thickness))),
    ...railings.map((piece) => lineRect(piece, 0, piece.thickness)),
  ]
}
