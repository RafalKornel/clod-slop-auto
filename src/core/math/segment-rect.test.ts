import { describe, expect, it } from 'vitest'
import { segmentCrossesRect, segmentRectDistance } from './segment-rect'

describe('segmentCrossesRect', () => {
  const rect = { x: 10, y: 10, width: 10, height: 10 }

  it('sees a segment through the inside, not one along the edge or short of it', () => {
    expect(segmentCrossesRect({ x: 0, y: 15 }, { x: 30, y: 15 }, rect)).toBe(true)
    expect(segmentCrossesRect({ x: 0, y: 10 }, { x: 30, y: 10 }, rect)).toBe(false)
    expect(segmentCrossesRect({ x: 0, y: 15 }, { x: 5, y: 15 }, rect)).toBe(false)
  })

  it('sees a diagonal through a corner region and a segment that starts inside', () => {
    expect(segmentCrossesRect({ x: 5, y: 12 }, { x: 15, y: 25 }, rect)).toBe(true)
    expect(segmentCrossesRect({ x: 15, y: 15 }, { x: 15, y: 15 }, rect)).toBe(true)
    expect(segmentCrossesRect({ x: 0, y: 0 }, { x: 10, y: 10 }, rect)).toBe(false)
  })
})

describe('segmentRectDistance', () => {
  const rect = { x: 10, y: 10, width: 10, height: 10 }

  it('is 0 through the rectangle and the gap beside an edge', () => {
    expect(segmentRectDistance({ x: 0, y: 15 }, { x: 30, y: 15 }, rect)).toBe(0)
    expect(segmentRectDistance({ x: 0, y: 25 }, { x: 30, y: 25 }, rect)).toBeCloseTo(5)
    expect(segmentRectDistance({ x: 12, y: 0 }, { x: 18, y: 0 }, rect)).toBeCloseTo(10)
  })

  it('is round at a corner, not square', () => {
    // Passing the corner (20, 20) diagonally: 3 * sqrt(2) away, though inside the rectangle grown by 3.
    expect(segmentRectDistance({ x: 20, y: 26 }, { x: 26, y: 20 }, rect)).toBeCloseTo(3 * Math.SQRT2)
  })
})
