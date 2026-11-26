import { describe, expect, it } from 'vitest'
import { floaterAlpha, floaterCommands, floaterOffset } from './floater-commands'
import type { Floater } from './floater'
import { FLOATER_LIFETIME_SECONDS } from './floater-store'
import { LOOK } from './palette'

const floater: Floater = {
  kind: 'tokens',
  text: '+3 T',
  anchor: { x: 100, y: 100 },
  scale: 1,
  bornAt: 5,
  velocity: { x: 20, y: -40 },
}

describe('floaterOffset', () => {
  it('starts above the anchor and follows the launch velocity, bent by gravity', () => {
    expect(floaterOffset(floater.velocity, 0)).toEqual({ x: 0, y: -LOOK.floaterStart })
    const later = floaterOffset(floater.velocity, 0.5)
    expect(later.x).toBeCloseTo(10)
    expect(later.y).toBeCloseTo(-LOOK.floaterStart - 20 + LOOK.floaterGravity * 0.25)
  })
})

describe('floaterAlpha', () => {
  it('stays opaque, then fades to nothing', () => {
    expect(floaterAlpha(0)).toBe(1)
    expect(floaterAlpha(0.6)).toBe(1)
    expect(floaterAlpha(0.8)).toBeCloseTo(0.5)
    expect(floaterAlpha(1)).toBe(0)
  })
})

describe('floaterCommands', () => {
  it('draws a shadow and the coloured text at its offset', () => {
    const commands = floaterCommands([floater], 5.5)
    expect(commands).toHaveLength(2)
    const text = commands[1]
    if (text?.kind !== 'text') throw new Error('expected text')
    expect(text.text).toBe('+3 T')
    expect(text.position.x).toBeCloseTo(100 + 10)
    expect(text.color).toBe('rgba(255, 225, 77, 1.000)')
  })

  it('sizes the text by the scale', () => {
    const [, text] = floaterCommands([{ ...floater, scale: 2 }], 5)
    if (text?.kind !== 'text') throw new Error('expected text')
    expect(text.size).toBe(LOOK.floaterSize * 2)
  })

  it('moves along its own direction, not always up', () => {
    const left = floaterCommands([{ ...floater, velocity: { x: -30, y: -10 } }], 5.5)[1]
    const right = floaterCommands([{ ...floater, velocity: { x: 30, y: -10 } }], 5.5)[1]
    if (left?.kind !== 'text' || right?.kind !== 'text') throw new Error('expected text')
    expect(left.position.x).toBeLessThan(100)
    expect(right.position.x).toBeGreaterThan(100)
  })

  it('draws nothing while waiting out its delay or after the lifetime', () => {
    expect(floaterCommands([{ ...floater, bornAt: 5.2 }], 5)).toEqual([])
    expect(floaterCommands([floater], 5 + FLOATER_LIFETIME_SECONDS)).toEqual([])
  })
})
