import { describe, expect, it } from 'vitest'
import { lightPatchCorners, polygonStrips, rectIntersection } from './light-patch'

describe('lightPatchCorners', () => {
  it('starts on the inner face of a top wall and moves down by the sweep', () => {
    const corners = lightPatchCorners({ axis: 'horizontal', at: -6, from: 200, to: 256, inside: 1 }, 12, { x: -64, y: 96 })
    expect(corners).toEqual([
      { x: 200, y: 0 },
      { x: 256, y: 0 },
      { x: 192, y: 96 },
      { x: 136, y: 96 },
    ])
  })

  it('starts on the inner face of a right wall', () => {
    const corners = lightPatchCorners({ axis: 'vertical', at: 1126, from: 72, to: 128, inside: -1 }, 12, { x: -64, y: 96 })
    expect(corners).toEqual([
      { x: 1120, y: 72 },
      { x: 1120, y: 128 },
      { x: 1056, y: 224 },
      { x: 1056, y: 168 },
    ])
  })
})

describe('polygonStrips', () => {
  it('cuts a rectangle into full-width strips', () => {
    const square = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 8 },
      { x: 0, y: 8 },
    ]
    expect(polygonStrips(square, 4)).toEqual([
      { x: 0, y: 0, width: 10, height: 4 },
      { x: 0, y: 4, width: 10, height: 4 },
    ])
  })

  it('steps a slanted parallelogram, each strip as wide as the shape at its middle', () => {
    const slanted = [
      { x: 8, y: 0 },
      { x: 16, y: 0 },
      { x: 8, y: 8 },
      { x: 0, y: 8 },
    ]
    expect(polygonStrips(slanted, 4)).toEqual([
      { x: 6, y: 0, width: 8, height: 4 },
      { x: 2, y: 4, width: 8, height: 4 },
    ])
  })

  it('makes the last strip shorter when the height is not a whole number of steps', () => {
    const square = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 6 },
      { x: 0, y: 6 },
    ]
    expect(polygonStrips(square, 4)).toEqual([
      { x: 0, y: 0, width: 10, height: 4 },
      { x: 0, y: 4, width: 10, height: 2 },
    ])
  })
})

describe('rectIntersection', () => {
  it('returns the overlap', () => {
    expect(rectIntersection({ x: 0, y: 0, width: 10, height: 10 }, { x: 5, y: -5, width: 10, height: 10 })).toEqual([
      { x: 5, y: 0, width: 5, height: 5 },
    ])
  })

  it('returns nothing for rectangles that only touch or miss', () => {
    expect(rectIntersection({ x: 0, y: 0, width: 10, height: 10 }, { x: 10, y: 0, width: 5, height: 5 })).toEqual([])
    expect(rectIntersection({ x: 0, y: 0, width: 10, height: 10 }, { x: 50, y: 50, width: 5, height: 5 })).toEqual([])
  })
})
