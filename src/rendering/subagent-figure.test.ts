import { describe, expect, it } from 'vitest'
import { getSpriteImage } from '../assets'
import { MODEL_ORDER } from '../core'
import { SUBAGENT_LOOK, SUBAGENT_SIZES } from './palette'
import { subagentAlpha, subagentFigure } from './subagent-figure'
import { makeSubagent } from './test-fixtures'

describe('subagentAlpha', () => {
  it('is opaque until the last second, then fades to the lowest opacity', () => {
    expect(subagentAlpha(5)).toBe(1)
    expect(subagentAlpha(1)).toBe(1)
    expect(subagentAlpha(0.5)).toBeLessThan(1)
    expect(subagentAlpha(0.5)).toBeGreaterThan(subagentAlpha(0.1))
    expect(subagentAlpha(-0.1)).toBeCloseTo(SUBAGENT_LOOK.fadeAlphaLow)
  })
})

describe('subagentFigure', () => {
  const sprite = (changes: Parameters<typeof makeSubagent>[0], timeSeconds = 0) => {
    const [command] = subagentFigure(makeSubagent(changes), timeSeconds).body
    if (command?.kind !== 'sprite') throw new Error('expected a sprite')
    return command
  }

  it('grows with the model, each with its own sprite', () => {
    const commands = MODEL_ORDER.map((model) => sprite({ model }))
    const widths = commands.map((command) => command.bounds.width)
    expect(widths).toEqual([16, 22, 28, 40])
    expect(commands.map((command) => command.bounds.height)).toEqual(widths)
    expect(new Set(commands.map((command) => command.sprite)).size).toBe(MODEL_ORDER.length)
  })

  it('draws Opus with the seated Clod sprite', () => {
    expect(sprite({ model: 'opus' }).sprite).toBe('clod-working-0')
  })

  it('uses each model sprite at its own pixel grid', () => {
    const grids = MODEL_ORDER.map((model) => getSpriteImage(sprite({ model }).sprite).size.width)
    expect(grids).toEqual([8, 11, 32, 24])
  })

  it('draws one sprite and no bar or tooltip', () => {
    const figure = subagentFigure(makeSubagent({ model: 'sonnet' }), 0)
    expect(figure.body).toHaveLength(1)
    expect(figure.overlay).toEqual([])
    expect(figure.tooltip).toEqual([])
    expect(figure.sortY).toBe(100 + SUBAGENT_SIZES.sonnet / 2)
  })

  it('fades the sprite in its last second', () => {
    expect(sprite({ remainingSeconds: 3 }).alpha).toBe(1)
    expect(sprite({ remainingSeconds: 0.5 }).alpha).toBe(subagentAlpha(0.5))
  })

  it('bobs consecutive subagents at different phases', () => {
    const lift = (id: `subagent-${number}`) => sprite({ id }).bounds.y
    expect(Math.abs(lift('subagent-1') - lift('subagent-2'))).toBeGreaterThan(0.1)
  })
})
