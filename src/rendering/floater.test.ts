import { describe, expect, it } from 'vitest'
import type { GameEvent } from '../core'
import { floatersForEvents, launchFloater, progressFloater, sizeScale } from './floater'
import type { FloaterBaselines } from './floater'
import { LOOK } from './palette'
import { makeState } from './test-fixtures'

const BASELINES: FloaterBaselines = {
  motivationGain: 0.2,
  motivationLoss: 0.1,
  tokens: 5,
  damage: 1,
  progress: 0.01,
}

describe('sizeScale', () => {
  it('gives a regular size at the baseline', () => {
    expect(sizeScale(5, 5)).toBe(1)
  })

  it('shrinks below the baseline and grows above it', () => {
    expect(sizeScale(2.5, 5)).toBeLessThan(1)
    expect(sizeScale(10, 5)).toBeGreaterThan(1)
  })

  it('grows more slowly than it shrinks, so big numbers do not blow up', () => {
    const down = 1 - sizeScale(2.5, 5)
    const up = sizeScale(10, 5) - 1
    expect(up).toBeLessThan(down)
    expect(sizeScale(1000, 5)).toBeLessThanOrEqual(LOOK.floaterScaleMax)
    expect(sizeScale(0.001, 5)).toBeGreaterThanOrEqual(LOOK.floaterScaleMin)
  })

  it('is the minimum size for a value of zero', () => {
    expect(sizeScale(0, 5)).toBe(LOOK.floaterScaleMin)
  })
})

describe('floatersForEvents', () => {
  const state = makeState()
  const clodSeat = { x: 96, y: 80 }
  const trollAt = { x: 200, y: 100 }

  it('shows tokens and the motivation gain of a whipped Clod, motivation as plain points', () => {
    const events: GameEvent[] = [
      { kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 3, motivationGained: 0.2 },
    ]
    expect(floatersForEvents(events, state, state, BASELINES)).toEqual([
      { kind: 'tokens', text: '+3 T', anchor: clodSeat, scale: sizeScale(3, 5) },
      { kind: 'motivation-gain', text: '+20', anchor: clodSeat, scale: 1 },
    ])
  })

  it('skips a zero token payout and a gain that rounds to nothing', () => {
    const events: GameEvent[] = [
      { kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 0, motivationGained: 0.001 },
    ]
    expect(floatersForEvents(events, state, state, BASELINES)).toEqual([])
  })

  it('shows the motivation a troll takes off a Clod, in red', () => {
    const events: GameEvent[] = [
      { kind: 'clod-drained', clodId: 'clod-1', enemyId: 'enemy-1', enemyKind: 'troll', motivationLost: 0.1 },
    ]
    expect(floatersForEvents(events, state, state, BASELINES)).toEqual([
      { kind: 'motivation-loss', text: '-10', anchor: clodSeat, scale: 1 },
    ])
  })

  it('shows damage at the enemy', () => {
    const events: GameEvent[] = [
      { kind: 'enemy-hit', enemyId: 'enemy-1', enemyKind: 'troll', damage: 2 },
    ]
    expect(floatersForEvents(events, state, state, BASELINES)).toEqual([
      { kind: 'damage', text: '-2', anchor: trollAt, scale: sizeScale(2, 1) },
    ])
  })

  it('still shows damage for an enemy defeated in the same step', () => {
    const gone = state.withEnemies([])
    const events: GameEvent[] = [
      { kind: 'enemy-hit', enemyId: 'enemy-1', enemyKind: 'troll', damage: 1 },
      { kind: 'enemy-defeated', enemyId: 'enemy-1', enemyKind: 'troll' },
    ]
    expect(floatersForEvents(events, state, gone, BASELINES)).toEqual([
      { kind: 'damage', text: '-1', anchor: trollAt, scale: 1 },
    ])
  })

  it('ignores events for entities it cannot find and events with no number', () => {
    const events: GameEvent[] = [
      { kind: 'clod-whipped', clodId: 'clod-9', tokensEarned: 4, motivationGained: 0.2 },
      { kind: 'enemy-hit', enemyId: 'enemy-9', enemyKind: 'troll', damage: 1 },
      { kind: 'whip-cracked', aimAngle: 0 },
    ]
    expect(floatersForEvents(events, state, state, BASELINES)).toEqual([])
  })
})

describe('launchFloater', () => {
  const base = { kind: 'tokens', text: '+3 T', anchor: { x: 0, y: 0 }, scale: 1 } as const

  it('delays the floater inside the configured range', () => {
    const floater = launchFloater(base, 10, () => 0.5)
    expect(floater.bornAt).toBeGreaterThanOrEqual(10 + LOOK.floaterDelayMin)
    expect(floater.bornAt).toBeLessThanOrEqual(10 + LOOK.floaterDelayMax)
  })

  it('launches upwards, within the spread', () => {
    const floater = launchFloater(base, 0, () => 0.5)
    expect(floater.velocity.y).toBeLessThan(0)
    const angle = Math.atan2(floater.velocity.y, floater.velocity.x)
    expect(Math.abs(angle + Math.PI / 2)).toBeLessThanOrEqual(LOOK.floaterSpread + 1e-9)
  })
})

describe('progressFloater', () => {
  const state = makeState()
  const withCompletion = (completion: number) =>
    state.withProgress(state.progress.withCompletion(completion))
  const tvCentre = { x: 220, y: 18 }

  it('shows whole percent gained at the TV', () => {
    const result = progressFloater(withCompletion(0.1), withCompletion(0.13), 0, BASELINES.progress)
    expect(result.floater).toEqual({ kind: 'progress', text: '+3%', anchor: tvCentre, scale: sizeScale(0.03, 0.01) })
    expect(result.pendingPercent).toBeCloseTo(0)
  })

  it('keeps fractions of a percent until they add up', () => {
    const first = progressFloater(withCompletion(0), withCompletion(0.004), 0, BASELINES.progress)
    expect(first.floater).toBeNull()
    const second = progressFloater(withCompletion(0.004), withCompletion(0.011), first.pendingPercent, BASELINES.progress)
    expect(second.floater?.text).toBe('+1%')
    expect(second.pendingPercent).toBeCloseTo(0.1)
  })

  it('gains nothing when the stage resets to 0', () => {
    const result = progressFloater(withCompletion(0.999), withCompletion(0), 0.5, BASELINES.progress)
    expect(result.floater).toBeNull()
    expect(result.pendingPercent).toBeCloseTo(0.5)
  })
})
