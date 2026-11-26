import { describe, expect, it } from 'vitest'
import { circleOverlapsRect, closestPointInRect } from './rect'

const rect = { x: 10, y: 10, width: 20, height: 10 }

describe('closestPointInRect', () => {
  it('returns an inside point unchanged', () => {
    expect(closestPointInRect(rect, { x: 15, y: 12 })).toEqual({ x: 15, y: 12 })
  })

  it('projects an outside point onto the edge', () => {
    expect(closestPointInRect(rect, { x: 0, y: 40 })).toEqual({ x: 10, y: 20 })
  })
})

describe('circleOverlapsRect', () => {
  it('detects overlap', () => {
    expect(circleOverlapsRect({ x: 6, y: 15 }, 5, rect)).toBe(true)
  })

  it('ignores touching and distant circles', () => {
    expect(circleOverlapsRect({ x: 5, y: 15 }, 5, rect)).toBe(false)
    expect(circleOverlapsRect({ x: 6, y: 6 }, 5, rect)).toBe(false)
  })
})
