import { describe, expect, it } from 'vitest'
import { DROP_SHADOW, dropShadow } from './drop-shadow'

describe('dropShadow', () => {
  it('is the sprite silhouette in the shadow colour, offset down and right, same size', () => {
    const bounds = { x: 10, y: 20, width: 64, height: 32 }
    expect(dropShadow('sofa-tropical', bounds)).toEqual({
      kind: 'sprite-shadow',
      sprite: 'sofa-tropical',
      bounds: { x: 10 + DROP_SHADOW.offset.x, y: 20 + DROP_SHADOW.offset.y, width: 64, height: 32 },
      color: DROP_SHADOW.color,
    })
  })

  it('falls down and to the right, away from the top-left light', () => {
    expect(DROP_SHADOW.offset.x).toBeGreaterThan(0)
    expect(DROP_SHADOW.offset.y).toBeGreaterThan(0)
  })
})
