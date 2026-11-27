import { describe, expect, it } from 'vitest'
import { SPRITE_DATA, SPRITE_IDS, getSpriteImage, spriteRuns, spriteSize } from './index'
import type { SpriteId } from './index'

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
  /** Grid side of each sprite. */
  const sides: Readonly<Record<SpriteId, number>> = {
    'player-down': 12,
    'player-up': 12,
    'player-side': 12,
    'clod-working': 12,
    'clod-slacking': 12,
    'clod-rate-limited': 12,
    troll: 24,
    'troll-huge': 24,
    'dmca-agent': 12,
    'subagent-haiku': 8,
    'subagent-sonnet': 11,
    'subagent-fable': 24,
  }

  it.each(SPRITE_IDS)('%s is a valid square grid with pixels', (id) => {
    const side = sides[id]
    expect(spriteSize(SPRITE_DATA[id])).toEqual({ width: side, height: side })
    const image = getSpriteImage(id)
    expect(image.runs.length).toBeGreaterThan(0)
    expect(image.size).toEqual({ width: side, height: side })
  })
})
