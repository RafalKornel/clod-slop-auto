import { describe, expect, it } from 'vitest'
import { Clod } from '../core'
import { frenzyShake, frenzyTintCommands, phaseOfId } from './frenzy-effect'
import { FRENZY } from './palette'
import type { SpriteCommand } from './sprite-tint'
import { makeState } from './test-fixtures'

const SPRITE: SpriteCommand = {
  kind: 'sprite',
  sprite: 'clod-working-0',
  bounds: { x: 84, y: 64, width: 32, height: 32 },
  flipX: false,
  alpha: 1,
}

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

describe('frenzyTintCommands', () => {
  /** Opacity of the tint in `color` at `time`, 0 when it is not drawn. */
  const alphaOf = (color: string, time: number): number =>
    frenzyTintCommands(frenzied(), SPRITE, time).reduce(
      (found, c) => (c.kind === 'sprite-tint' && c.color === color ? c.alpha : found),
      0,
    )
  /** Two full colour cycles. */
  const TIMES = Array.from({ length: 241 }, (_, index) => index * 0.01)

  it('draws nothing while calm or cooling down', () => {
    expect(frenzyTintCommands(clod(), SPRITE, 1)).toEqual([])
    expect(frenzyTintCommands(coolingDown(), SPRITE, 1)).toEqual([])
  })

  it('only tints the sprite while frenzied', () => {
    const commands = frenzyTintCommands(frenzied(), SPRITE, 1)
    expect(commands.length).toBeGreaterThan(0)
    for (const command of commands) {
      expect(command).toMatchObject({ kind: 'sprite-tint', sprite: SPRITE.sprite, bounds: SPRITE.bounds })
    }
  })

  it.each([
    ['pink', FRENZY.pink],
    ['blue', FRENZY.blue],
  ])('fades %s all the way in and out', (_, color) => {
    const alphas = TIMES.map((time) => alphaOf(color, time))
    expect(Math.min(...alphas)).toBeCloseTo(0, 2)
    expect(Math.max(...alphas)).toBeCloseTo(FRENZY.tintAlpha, 2)
  })

  it('keeps the total strength while the colours cross fade', () => {
    for (const time of TIMES) {
      expect(alphaOf(FRENZY.pink, time) + alphaOf(FRENZY.blue, time)).toBeCloseTo(FRENZY.tintAlpha, 9)
    }
  })
})
