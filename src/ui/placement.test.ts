import { describe, expect, it } from 'vitest'
import { placeAbove } from './placement'

const viewport = { width: 800, height: 600 }
const size = { width: 100, height: 40 }

describe('placeAbove', () => {
  it('centres the panel above the anchor', () => {
    expect(placeAbove({ x: 400, y: 300 }, size, viewport, 6, 4)).toEqual({
      x: 350,
      y: 254,
    })
  })

  it('keeps the panel inside the left and top edges', () => {
    expect(placeAbove({ x: 0, y: 10 }, size, viewport, 6, 4)).toEqual({
      x: 4,
      y: 4,
    })
  })

  it('keeps the panel inside the right and bottom edges', () => {
    expect(placeAbove({ x: 900, y: 900 }, size, viewport, 6, 4)).toEqual({
      x: 696,
      y: 556,
    })
  })

  it('pins to the margin when the viewport is smaller than the panel', () => {
    expect(
      placeAbove({ x: 50, y: 50 }, size, { width: 50, height: 20 }, 6, 4),
    ).toEqual({ x: 4, y: 4 })
  })
})
