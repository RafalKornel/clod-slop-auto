import { describe, expect, it } from 'vitest'
import type { SpriteAnimation } from '../assets'
import { animationFrame } from './animation-frame'

const WALK: SpriteAnimation = { frames: ['maestro-down-idle-0', 'maestro-side-idle-0', 'maestro-up-idle-0'], fps: 4 }

describe('animationFrame', () => {
  it('shows each frame for 1 / fps seconds, in order', () => {
    expect(animationFrame(WALK, 0, 0)).toBe('maestro-down-idle-0')
    expect(animationFrame(WALK, 0.24, 0)).toBe('maestro-down-idle-0')
    expect(animationFrame(WALK, 0.25, 0)).toBe('maestro-side-idle-0')
    expect(animationFrame(WALK, 0.5, 0)).toBe('maestro-up-idle-0')
  })

  it('loops back to the first frame', () => {
    expect(animationFrame(WALK, 0.75, 0)).toBe('maestro-down-idle-0')
    expect(animationFrame(WALK, 9.1, 0)).toBe('maestro-down-idle-0')
  })

  it('shifts the loop by the phase', () => {
    expect(animationFrame(WALK, 0, 0.25)).toBe('maestro-side-idle-0')
    expect(animationFrame(WALK, 0.25, 0.25)).toBe('maestro-up-idle-0')
  })

  it('handles a negative phase', () => {
    expect(animationFrame(WALK, 0, -0.25)).toBe('maestro-up-idle-0')
  })

  it('stays on the first frame when the rate or time is not usable', () => {
    expect(animationFrame({ ...WALK, fps: 0 }, 1, 0)).toBe('maestro-down-idle-0')
    expect(animationFrame(WALK, Number.NaN, 0)).toBe('maestro-down-idle-0')
  })

  it('always shows the only frame of a one-frame animation', () => {
    expect(animationFrame({ frames: ['troll-walk-0'], fps: 8 }, 3.7, 0.2)).toBe('troll-walk-0')
  })
})
