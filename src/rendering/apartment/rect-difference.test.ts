import { describe, expect, it } from 'vitest'
import type { Rect } from '../../core'
import { rectDifference } from './rect-difference'

const OUTER: Rect = { x: 0, y: 0, width: 100, height: 60 }

function area(rects: readonly Rect[]): number {
  return rects.reduce((sum, rect) => sum + rect.width * rect.height, 0)
}

describe('rectDifference', () => {
  it('returns the strips around a rectangle in the middle', () => {
    const pieces = rectDifference(OUTER, { x: 20, y: 10, width: 30, height: 20 })
    expect(pieces).toEqual([
      { x: 0, y: 0, width: 100, height: 10 },
      { x: 0, y: 30, width: 100, height: 30 },
      { x: 0, y: 10, width: 20, height: 20 },
      { x: 50, y: 10, width: 50, height: 20 },
    ])
    expect(area(pieces)).toBe(100 * 60 - 30 * 20)
  })

  it('leaves out empty strips when the inner rectangle touches the corner', () => {
    expect(rectDifference(OUTER, { x: 0, y: 0, width: 40, height: 60 })).toEqual([
      { x: 40, y: 0, width: 60, height: 60 },
    ])
  })

  it('clips an inner rectangle that sticks out', () => {
    const pieces = rectDifference(OUTER, { x: -10, y: -10, width: 60, height: 30 })
    expect(area(pieces)).toBe(100 * 60 - 50 * 20)
  })

  it('returns nothing when the inner rectangle covers everything', () => {
    expect(rectDifference(OUTER, { x: -5, y: -5, width: 200, height: 200 })).toEqual([])
  })

  it('returns the outer rectangle when the inner one misses it', () => {
    expect(rectDifference(OUTER, { x: 200, y: 0, width: 10, height: 10 })).toEqual([OUTER])
  })
})
