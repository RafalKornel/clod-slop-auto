import { describe, expect, it } from 'vitest'
import { Clod } from '../core'
import { frenzyGlowCommands, frenzyShake, phaseOfId } from './frenzy-effect'
import { FRENZY, FRENZY_RGB, HIT_FLASH_RGB } from './palette'
import { makeState } from './test-fixtures'

const CENTER = { x: 100, y: 80 }

function clod(): Clod {
  const found = makeState().clods[0]
  if (found === undefined) throw new Error('fixture')
  return found
}

/** A second calm Clod with its own id, built from the fixture's data. */
function otherClod(): Clod {
  const base = clod()
  return new Clod({
    id: 'clod-2',
    deskId: base.deskId,
    tier: base.tier,
    motivation: base.motivation,
    activity: base.activity,
    frenzy: { kind: 'frenzied', remainingSeconds: 6 },
    progressTick: base.progressTick,
  })
}

const frenzied = (): Clod => clod().startFrenzy(6)
const coolingDown = (): Clod => frenzied().endFrenzy(3)

describe('frenzyShake', () => {
  it('is zero while calm or cooling down', () => {
    expect(frenzyShake(clod(), 1.234)).toEqual({ x: 0, y: 0 })
    expect(frenzyShake(coolingDown(), 1.234)).toEqual({ x: 0, y: 0 })
  })

  it('stays within a pixel or two of the sprite, and moves over time', () => {
    const samples = Array.from({ length: 200 }, (_, index) => frenzyShake(frenzied(), index * 0.01))
    for (const offset of samples) {
      expect(Math.abs(offset.x)).toBeLessThanOrEqual(FRENZY.shakeDistance)
      expect(Math.abs(offset.y)).toBeLessThanOrEqual(FRENZY.shakeDistance)
    }
    expect(new Set(samples.map((offset) => offset.x)).size).toBeGreaterThan(10)
  })

  it('is deterministic for the same Clod and time', () => {
    expect(frenzyShake(frenzied(), 0.5)).toEqual(frenzyShake(frenzied(), 0.5))
  })

  it('differs between Clods at the same time', () => {
    expect(frenzyShake(frenzied(), 0.3)).not.toEqual(frenzyShake(otherClod(), 0.3))
  })
})

describe('phaseOfId', () => {
  it('gives a value in [0, 1) that differs between ids', () => {
    const phases = ['clod-1', 'clod-2', 'clod-3', 'clod-10'].map(phaseOfId)
    for (const phase of phases) {
      expect(phase).toBeGreaterThanOrEqual(0)
      expect(phase).toBeLessThan(1)
    }
    expect(new Set(phases).size).toBe(phases.length)
  })
})

describe('frenzyGlowCommands', () => {
  it('draws nothing while calm or cooling down', () => {
    expect(frenzyGlowCommands(clod(), CENTER, 1)).toEqual([])
    expect(frenzyGlowCommands(coolingDown(), CENTER, 1)).toEqual([])
  })

  it('draws a halo circle around the centre while frenzied', () => {
    const [halo, ...rest] = frenzyGlowCommands(frenzied(), CENTER, 1)
    expect(rest).toEqual([])
    expect(halo).toMatchObject({ kind: 'circle', center: CENTER, radius: FRENZY.glowRadius })
  })

  it('uses a glow colour distinct from the red hit flash', () => {
    const [halo] = frenzyGlowCommands(frenzied(), CENTER, 1)
    expect(halo?.kind === 'circle' && halo.color.startsWith(`rgba(${HIT_FLASH_RGB.r}, ${HIT_FLASH_RGB.g}, ${HIT_FLASH_RGB.b},`)).toBe(false)
    expect(halo?.kind === 'circle' && halo.color.startsWith(`rgba(${FRENZY_RGB.r}, ${FRENZY_RGB.g}, ${FRENZY_RGB.b},`)).toBe(true)
  })

  it('pulses between the low and high opacity', () => {
    const alphas = Array.from({ length: 100 }, (_, index) => {
      const [halo] = frenzyGlowCommands(frenzied(), CENTER, index * 0.01)
      const match = halo?.kind === 'circle' ? /, ([\d.]+)\)$/.exec(halo.color) : null
      return Number(match?.[1])
    })
    expect(Math.min(...alphas)).toBeCloseTo(FRENZY.glowAlphaLow, 2)
    expect(Math.max(...alphas)).toBeCloseTo(FRENZY.glowAlphaHigh, 2)
  })
})
