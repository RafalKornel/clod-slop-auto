import { describe, expect, it } from 'vitest'
import { MODEL_ORDER } from '../core'
import {
  ANIMATIONS,
  ANIMATION_DATA,
  ART_PALETTE,
  SPRITE_DATA,
  SPRITE_IDS,
  getSpriteImage,
  spriteFrame,
  spriteRuns,
  spriteSize,
} from './index'
import type { PixelSprite, SpriteAnimation, SpriteId } from './index'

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

describe('spriteFrame', () => {
  const frames: readonly PixelSprite[] = [
    { rows: ['A'], palette: { A: '#111' } },
    { rows: ['B'], palette: { B: '#222' } },
  ]

  it('returns the frame at the index', () => {
    expect(spriteFrame(frames, 1)).toBe(frames[1])
  })

  it('throws when the frame does not exist', () => {
    expect(() => spriteFrame(frames, 2)).toThrow(/frame 2/)
  })
})

describe('registered sprites', () => {
  it.each(SPRITE_IDS)('%s is a valid grid with pixels', (id) => {
    const size = spriteSize(SPRITE_DATA[id])
    expect(size.width).toBeGreaterThan(0)
    expect(size.height).toBeGreaterThan(0)
    const image = getSpriteImage(id)
    expect(image.runs.length).toBeGreaterThan(0)
    expect(image.size).toEqual(size)
  })

  it('returns the same image object on every call', () => {
    expect(getSpriteImage('troll-walk-0')).toBe(getSpriteImage('troll-walk-0'))
  })

  it('lists every key of the sprite data once', () => {
    expect(SPRITE_IDS.toSorted()).toEqual(Object.keys(SPRITE_DATA).toSorted())
  })

  /** Grid side of the character sprites. */
  const placeholderSides: [SpriteId, number][] = [
    ['maestro-down-idle-0', 32],
    ['maestro-side-walk-0', 32],
    ['maestro-angry-0', 32],
    ['clod-working-0', 32],
    ['clod-fleeing-0', 32],
    ['troll-walk-0', 32],
    ['troll-huge-walk-0', 32],
    ['dmca-agent-walk-0', 32],
    ['subagent-haiku-0', 16],
    ['subagent-sonnet-0', 22],
    ['subagent-opus-0', 28],
    ['subagent-fable-0', 40],
  ]

  it.each(placeholderSides)('%s is a %d px square', (id, side) => {
    expect(getSpriteImage(id).size).toEqual({ width: side, height: side })
  })
})

describe('subagent sprites', () => {
  it.each(MODEL_ORDER)('%s has its own walk of distinct, outlined frames', (model) => {
    const { frames } = ANIMATIONS[`subagent-${model}`]
    expect(frames).toEqual([0, 1, 2, 3, 4, 5].map((index) => `subagent-${model}-${index}`))
    expect(new Set(frames.map((id) => SPRITE_DATA[id].rows.join('\n'))).size).toBeGreaterThan(1)
    for (const id of frames) {
      expect(SPRITE_DATA[id].palette, id).toBe(ART_PALETTE)
      expect(SPRITE_DATA[id].rows.join(''), id).toContain('O')
    }
  })

  it('grow with the model', () => {
    const sides = MODEL_ORDER.map((model) => getSpriteImage(ANIMATIONS[`subagent-${model}`].frames[0]).size.width)
    expect(sides).toEqual(sides.toSorted((a, b) => a - b))
    expect(new Set(sides).size).toBe(MODEL_ORDER.length)
  })
})

describe('animations', () => {
  const animations = Object.entries<SpriteAnimation>(ANIMATION_DATA)

  it('play at a positive rate and keep one frame size', () => {
    for (const [id, animation] of animations) {
      expect(animation.fps, id).toBeGreaterThan(0)
      const first = getSpriteImage(animation.frames[0]).size
      for (const frameId of animation.frames) {
        expect(getSpriteImage(frameId).size, `${id}: ${frameId}`).toEqual(first)
      }
    }
  })
})
