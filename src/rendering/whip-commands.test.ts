import { describe, expect, it } from 'vitest'
import { Player } from '../core'
import type { Whip } from '../core'
import { TEST_CONFIG, makeState } from './test-fixtures'
import { chargeCommands, sparkCommands, whipCommands } from './whip-commands'
import { WHIP_STYLES, whipStyle } from './whip-style'

const base = makeState().player
const timings = TEST_CONFIG.whip

function playerWith(whip: Whip, whipLevel = 0): Player {
  return new Player({ ...base, whip, whipLevel })
}

const swinging: Whip = { kind: 'swinging', aimAngle: 0, startAngle: -0.4, arcWidth: 1.6, direction: 1, range: 50, progress: 0.3, hitIds: [], charge: { kind: 'none' } }
const spinning: Whip = { kind: 'spinning', power: 'overcharged', startAngle: 0, turns: 3, range: 80, seconds: 0.8, progress: 0.1, chargeQueued: false }

describe('whipCommands', () => {
  it('draws nothing for a ready whip', () => {
    expect(whipCommands(playerWith({ kind: 'ready' }), 'rope', timings)).toEqual([])
  })

  it('draws a rope without wedges, the old sweep with wedges, or both', () => {
    const wedges = (look: 'rope' | 'sweep' | 'both') =>
      whipCommands(playerWith(swinging), look, timings).filter((c) => c.kind === 'wedge').length
    const lines = (look: 'rope' | 'sweep' | 'both') =>
      whipCommands(playerWith(swinging), look, timings).filter((c) => c.kind === 'line').length
    expect(wedges('rope')).toBe(0)
    expect(wedges('sweep')).toBeGreaterThan(0)
    expect(wedges('both')).toBe(wedges('sweep'))
    expect(lines('rope')).toBeGreaterThan(lines('sweep'))
    expect(lines('both')).toBe(lines('rope') + lines('sweep'))
  })

  it('draws a spin with its trail and, for the long charge, a shockwave ring', () => {
    const list = whipCommands(playerWith(spinning, 4), 'rope', timings)
    const rings = list.filter((c) => c.kind === 'ring')
    expect(rings.some((c) => c.kind === 'ring' && c.endAngle - c.startAngle >= Math.PI * 2 - 1e-9)).toBe(true)
    expect(list.some((c) => c.kind === 'line')).toBe(true)
  })
})

describe('chargeCommands', () => {
  const fullRings = (list: ReturnType<typeof chargeCommands>) =>
    list.filter((c) => c.kind === 'ring' && c.endAngle - c.startAngle >= Math.PI * 2 - 1e-9).length

  it('fills one ring towards the spin', () => {
    const charge = { kind: 'charging', seconds: timings.chargedSeconds / 2, level: 'none', walkMultiplier: 0.6 } as const
    const list = chargeCommands(playerWith(charge, 2), charge, whipStyle(2), timings)
    const filled = list.filter((c) => c.kind === 'ring' && c.endAngle - c.startAngle < Math.PI * 2 - 1e-9)
    expect(filled).toHaveLength(1)
    expect(fullRings(list)).toBe(1)
  })

  it('adds the outer ring for the long charge only from its unlock level', () => {
    const charge = { kind: 'charging', seconds: timings.chargedSeconds + 0.1, level: 'charged', walkMultiplier: 0.6 } as const
    const below = chargeCommands(playerWith(charge, 3), charge, whipStyle(3), timings)
    const at = chargeCommands(playerWith(charge, 4), charge, whipStyle(4), timings)
    expect(at.filter((c) => c.kind === 'ring').length).toBeGreaterThan(below.filter((c) => c.kind === 'ring').length)
  })
})

describe('sparkCommands', () => {
  it('is empty outside its span and a ray per style ray inside it', () => {
    const style = whipStyle(0)
    expect(sparkCommands({ x: 0, y: 0 }, style, -0.1, 2)).toEqual([])
    expect(sparkCommands({ x: 0, y: 0 }, style, 1, 2)).toEqual([])
    const list = sparkCommands({ x: 0, y: 0 }, style, 0.2, 2)
    expect(list.filter((c) => c.kind === 'line')).toHaveLength(style.sparkRays)
  })
})

describe('whipStyle', () => {
  it('has one style per level and clamps outside them', () => {
    expect(whipStyle(-1)).toBe(WHIP_STYLES[0])
    expect(whipStyle(99)).toBe(WHIP_STYLES.at(-1))
    expect(whipStyle(4).handWidth).toBeGreaterThan(whipStyle(0).handWidth)
  })
})
