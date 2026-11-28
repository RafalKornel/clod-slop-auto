import { describe, expect, it } from 'vitest'
import { spriteSize } from '../pixel-sprite'
import { FLOOR_WATER } from './water'

describe('FLOOR_WATER', () => {
  it('has 32x32 frames', () => {
    for (const frame of FLOOR_WATER) {
      expect(spriteSize(frame)).toEqual({ width: 32, height: 32 })
    }
  })

  it('draws every frame differently', () => {
    const pictures = FLOOR_WATER.map((frame) => frame.rows.join('\n'))
    expect(new Set(pictures).size).toBe(FLOOR_WATER.length)
  })
})
