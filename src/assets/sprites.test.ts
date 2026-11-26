import { describe, expect, it } from 'vitest'
import { SPRITE_DATA, SPRITE_IDS, getSpriteImage, spriteRuns, spriteSize } from './index'

describe('spriteRuns', () => {
  it('merges neighbours and skips transparent pixels', () => {
    const runs = spriteRuns({ rows: ['.AAB', 'A..A'], palette: { A: '#111', B: '#222' } })
    expect(runs).toEqual([
      { x: 1, y: 0, width: 2, color: '#111' },
      { x: 3, y: 0, width: 1, color: '#222' },
      { x: 0, y: 1, width: 1, color: '#111' },
      { x: 3, y: 1, width: 1, color: '#111' },
    ])
  })

  it('throws on ragged rows', () => {
    expect(() => spriteRuns({ rows: ['AA', 'A'], palette: { A: '#111' } })).toThrow(/width/)
  })

  it('throws on unknown palette keys', () => {
    expect(() => spriteRuns({ rows: ['AZ'], palette: { A: '#111' } })).toThrow(/palette/)
  })
})

describe('placeholder sprites', () => {
  it.each(SPRITE_IDS)('%s is a valid 12x12 grid with pixels', (id) => {
    expect(spriteSize(SPRITE_DATA[id])).toEqual({ width: 12, height: 12 })
    const image = getSpriteImage(id)
    expect(image.runs.length).toBeGreaterThan(0)
    expect(image.size).toEqual({ width: 12, height: 12 })
  })
})
