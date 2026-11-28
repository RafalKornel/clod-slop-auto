import type { Rect } from '../../core'

/**
 * The parts of `outer` not covered by `inner`, as up to four rectangles that do not overlap: a
 * full-width strip above and below, then the pieces left and right of `inner`. Empty pieces are
 * left out; when `inner` misses `outer` the result is `outer` itself.
 */
export function rectDifference(outer: Rect, inner: Rect): readonly Rect[] {
  const outerRight = outer.x + outer.width
  const outerBottom = outer.y + outer.height
  const left = Math.max(outer.x, inner.x)
  const top = Math.max(outer.y, inner.y)
  const right = Math.min(outerRight, inner.x + inner.width)
  const bottom = Math.min(outerBottom, inner.y + inner.height)
  if (right <= left || bottom <= top) return [outer]
  const pieces: Rect[] = [
    { x: outer.x, y: outer.y, width: outer.width, height: top - outer.y },
    { x: outer.x, y: bottom, width: outer.width, height: outerBottom - bottom },
    { x: outer.x, y: top, width: left - outer.x, height: bottom - top },
    { x: right, y: top, width: outerRight - right, height: bottom - top },
  ]
  return pieces.filter((piece) => piece.width > 0 && piece.height > 0)
}
