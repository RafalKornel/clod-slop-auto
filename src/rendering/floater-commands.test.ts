import { describe, expect, it } from 'vitest'
import { floaterAlpha, floaterCommands, floaterOffset } from './floater-commands'
import type { Floater, FloaterKind } from './floater'
import { FLOATER_LIFETIME_SECONDS } from './floater-store'
import { LOOK } from './palette'

const floater: Floater = {
  kind: 'tokens',
  text: '+3 T',
  anchor: { x: 100, y: 100 },
  scale: 1,
  critical: false,
  bornAt: 5,
  velocity: { x: 20, y: -40 },
}

/** The coloured text of each number in draw order: each number is a shadow then its text. */
function drawnTexts(floaters: readonly Floater[]): string[] {
  const texts: string[] = []
  for (const command of floaterCommands(floaters, 5)) {
    if (command.kind === 'text') texts.push(command.text)
  }
  return texts.filter((_, index) => index % 2 === 1)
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
    expect(text.color).toBe('rgba(255, 225, 77, 0.300)')
  })

  it('draws a regular number at the regular opacity, and its shadow at a share of it', () => {
    const [shadow, text] = floaterCommands([floater], 5)
    if (text?.kind !== 'text' || shadow?.kind !== 'text') throw new Error('expected text')
    expect(LOOK.floaterOpacity).toBeCloseTo(0.3)
    expect(text.color).toBe('rgba(255, 225, 77, 0.300)')
    expect(shadow.color).toBe('rgba(0, 0, 0, 0.210)')
  })

  it('draws a critical number at the critical opacity, and its shadow at a share of it', () => {
    const [shadow, text] = floaterCommands([{ ...floater, critical: true }], 5)
    if (text?.kind !== 'text' || shadow?.kind !== 'text') throw new Error('expected text')
    expect(LOOK.floaterCriticalOpacity).toBeCloseTo(0.85)
    expect(text.color).toBe('rgba(255, 225, 77, 0.850)')
    expect(shadow.color).toBe('rgba(0, 0, 0, 0.595)')
  })

  it('fades a regular and a critical number over the same time, each from its own opacity', () => {
    const fadeAt = floater.bornAt + FLOATER_LIFETIME_SECONDS * 0.8
    const [, regular] = floaterCommands([floater], fadeAt)
    const [, critical] = floaterCommands([{ ...floater, critical: true }], fadeAt)
    if (regular?.kind !== 'text' || critical?.kind !== 'text') throw new Error('expected text')
    expect(regular.color).toBe('rgba(255, 225, 77, 0.150)')
    expect(critical.color).toBe('rgba(255, 225, 77, 0.425)')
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

  it('draws a critical number larger, with a trailing "!"', () => {
    const [shadow, text] = floaterCommands([{ ...floater, critical: true }], 5)
    if (text?.kind !== 'text' || shadow?.kind !== 'text') throw new Error('expected text')
    expect(text.text).toBe('+3 T!')
    expect(shadow.text).toBe('+3 T!')
    expect(text.size).toBeCloseTo(LOOK.floaterSize * LOOK.floaterCriticalScale)
  })

  it('keeps the colour of its kind for a critical number', () => {
    const rgbs: Record<FloaterKind, string> = {
      damage: '255, 77, 77',
      tokens: '255, 225, 77',
      progress: '94, 200, 255',
      stolen: '255, 150, 30',
    }
    const kinds: readonly FloaterKind[] = ['damage', 'tokens', 'progress', 'stolen']
    for (const kind of kinds) {
      const [, text] = floaterCommands([{ ...floater, kind, critical: true }], 5)
      if (text?.kind !== 'text') throw new Error('expected text')
      expect(text.color).toBe(`rgba(${rgbs[kind]}, 0.850)`)
      const [, regular] = floaterCommands([{ ...floater, kind }], 5)
      if (regular?.kind !== 'text') throw new Error('expected text')
      expect(regular.color).toBe(`rgba(${rgbs[kind]}, 0.300)`)
    }
  })

  it('multiplies the size of a critical number by its scale and the critical factor', () => {
    const [, text] = floaterCommands([{ ...floater, scale: 2, critical: true }], 5)
    if (text?.kind !== 'text') throw new Error('expected text')
    expect(text.size).toBeCloseTo(LOOK.floaterSize * 2 * LOOK.floaterCriticalScale)
  })

  it('leaves a regular number as it was: its own colour, its size and no "!"', () => {
    const [, text] = floaterCommands([floater], 5)
    if (text?.kind !== 'text') throw new Error('expected text')
    expect(text.text).toBe('+3 T')
    expect(text.size).toBe(LOOK.floaterSize)
  })

  it('draws progress under tokens, and tokens under damage, whatever the creation order', () => {
    const damage: Floater = { ...floater, kind: 'damage', text: '-1' }
    const tokens: Floater = { ...floater, kind: 'tokens', text: '+3 T' }
    const progress: Floater = { ...floater, kind: 'progress', text: '+0.1%' }
    const created = [damage, tokens, progress, { ...tokens, text: '+4 T' }, { ...damage, text: '-2' }, { ...progress, text: '+0.2%' }]
    expect(drawnTexts(created)).toEqual(['+0.1%', '+0.2%', '+3 T', '+4 T', '-1', '-2'])
  })

  it('draws stolen progress over progress and under tokens', () => {
    const tokens: Floater = { ...floater, kind: 'tokens', text: '+3 T' }
    const stolen: Floater = { ...floater, kind: 'stolen', text: '-0.1%' }
    const progress: Floater = { ...floater, kind: 'progress', text: '+0.2%' }
    expect(drawnTexts([tokens, stolen, progress])).toEqual(['+0.2%', '-0.1%', '+3 T'])
  })

  it('keeps the creation order within each kind', () => {
    const first: Floater = { ...floater, kind: 'tokens', text: '+1 T' }
    const second: Floater = { ...floater, kind: 'tokens', text: '+2 T' }
    expect(drawnTexts([second, first])).toEqual(['+2 T', '+1 T'])
  })

  it('draws nothing while waiting out its delay or after the lifetime', () => {
    expect(floaterCommands([{ ...floater, bornAt: 5.2 }], 5)).toEqual([])
    expect(floaterCommands([floater], 5 + FLOATER_LIFETIME_SECONDS)).toEqual([])
  })
})
