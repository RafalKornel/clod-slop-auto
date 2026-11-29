import { describe, expect, it } from 'vitest'
import type { SpriteImage } from '../assets'
import { spriteOutlineImage } from './sprite-outline'

/** The pixels a sprite image's runs cover, as "x,y" keys. */
function coveredPixels(image: SpriteImage): Set<string> {
  const pixels = new Set<string>()
  for (const run of image.runs) {
    for (let x = run.x; x < run.x + run.width; x += 1) pixels.add(`${x},${run.y}`)
  }
  return pixels
}

describe('sprite outline', () => {
  it('is the ring just outside the opaque pixels, never the opaque pixels themselves', () => {
    // A single opaque pixel in the middle of a 3x3 sprite.
    const sprite: SpriteImage = { size: { width: 3, height: 3 }, runs: [{ x: 1, y: 1, width: 1, color: '#fff' }] }
    const outline = spriteOutlineImage(sprite)
    expect(outline.size).toEqual({ width: 5, height: 5 })
    // The sprite's pixel sits at (2,2) in the outline image, so the ring is its 8 neighbours.
    const expected = new Set(
      [
        [1, 1], [2, 1], [3, 1],
        [1, 2], [3, 2],
        [1, 3], [2, 3], [3, 3],
      ].map(([x, y]) => `${x},${y}`),
    )
    expect(coveredPixels(outline)).toEqual(expected)
  })

  it('is cached per sprite image', () => {
    const sprite: SpriteImage = { size: { width: 2, height: 2 }, runs: [{ x: 0, y: 0, width: 2, color: '#fff' }] }
    expect(spriteOutlineImage(sprite)).toBe(spriteOutlineImage(sprite))
  })
})
