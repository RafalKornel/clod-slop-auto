import { describe, expect, it } from 'vitest'
import { MODEL_ORDER } from '../core'
import { SUBAGENT_LOOK, SUBAGENT_RGB, SUBAGENT_SIZES } from './palette'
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
  it('grows with the model and gives each its own colour', () => {
    const sizes = MODEL_ORDER.map((model) => SUBAGENT_SIZES[model])
    expect(sizes).toEqual([...sizes].sort((a, b) => a - b))
    expect(new Set(sizes).size).toBe(MODEL_ORDER.length)
    expect(new Set(MODEL_ORDER.map((model) => JSON.stringify(SUBAGENT_RGB[model]))).size).toBe(MODEL_ORDER.length)
  })

  it('draws a blob with the model letter and no bar or tooltip', () => {
    const figure = subagentFigure(makeSubagent({ model: 'sonnet' }), 0)
    expect(figure.body.map((command) => command.kind)).toEqual(['circle', 'text'])
    expect(figure.body[1]).toMatchObject({ text: 'S' })
    expect(figure.overlay).toEqual([])
    expect(figure.tooltip).toEqual([])
    expect(figure.sortY).toBe(100 + SUBAGENT_SIZES.sonnet / 2)
  })

  it('bobs consecutive subagents at different phases', () => {
    const lift = (id: `subagent-${number}`) => {
      const [blob] = subagentFigure(makeSubagent({ id }), 0).body
      return blob?.kind === 'circle' ? blob.center.y : Number.NaN
    }
    expect(Math.abs(lift('subagent-1') - lift('subagent-2'))).toBeGreaterThan(0.1)
  })
})
