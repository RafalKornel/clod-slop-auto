import { describe, expect, it } from 'vitest'
import type { GameEvent } from '../core'
import { createBaselineTracker } from './baseline-tracker'
import { floatersForEvents, launchFloater, sizeScale } from './floater'
import type { FloaterBaselines } from './floater'
import { LOOK } from './palette'
import { makeState } from './test-fixtures'

const BASELINES: FloaterBaselines = {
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

  it('shows the tokens of a whipped Clod and no motivation number', () => {
    const events: GameEvent[] = [
      { kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 3, motivationGained: 0.2, tokensCritical: false, motivationCritical: false },
    ]
    expect(floatersForEvents(events, state, state, createBaselineTracker(BASELINES))).toEqual([
      { kind: 'tokens', text: '+3 T', anchor: clodSeat, scale: sizeScale(3, 5), critical: false },
    ])
  })

  it('skips a zero token payout, whatever the motivation gain', () => {
    const events: GameEvent[] = [
      { kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 0, motivationGained: 0.2, tokensCritical: false, motivationCritical: false },
    ]
    expect(floatersForEvents(events, state, state, createBaselineTracker(BASELINES))).toEqual([])
  })

  it('shows no number for the motivation a troll takes off a Clod', () => {
    const events: GameEvent[] = [
      { kind: 'clod-drained', clodId: 'clod-1', enemyId: 'enemy-1', enemyKind: 'troll', motivationLost: 0.1, critical: false },
    ]
    expect(floatersForEvents(events, state, state, createBaselineTracker(BASELINES))).toEqual([])
  })

  it('keeps only the tokens of a whipped Clod that was also drained', () => {
    const events: GameEvent[] = [
      { kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 2, motivationGained: 0.2, tokensCritical: false, motivationCritical: false },
      { kind: 'clod-drained', clodId: 'clod-1', enemyId: 'enemy-1', enemyKind: 'troll', motivationLost: 0.05, critical: false },
    ]
    expect(floatersForEvents(events, state, state, createBaselineTracker(BASELINES))).toEqual([
      { kind: 'tokens', text: '+2 T', anchor: clodSeat, scale: sizeScale(2, 5), critical: false },
    ])
  })

  it('carries each critical flag onto the number it belongs to', () => {
    const events: GameEvent[] = [
      { kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 3, motivationGained: 0.2, tokensCritical: true, motivationCritical: false },
      { kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 1, motivationGained: 0.2, tokensCritical: false, motivationCritical: true },
      { kind: 'clod-drained', clodId: 'clod-1', enemyId: 'enemy-1', enemyKind: 'troll', motivationLost: 0.1, critical: true },
      { kind: 'enemy-hit', enemyId: 'enemy-1', enemyKind: 'troll', damage: 2, critical: true },
    ]
    const floaters = floatersForEvents(events, state, state, createBaselineTracker(BASELINES))
    expect(floaters.map((floater) => [floater.kind, floater.critical])).toEqual([
      ['tokens', true],
      ['tokens', false],
      ['damage', true],
    ])
  })

  it('never marks the tokens of a defeated enemy as critical', () => {
    const gone = state.withEnemies([])
    const events: GameEvent[] = [
      { kind: 'enemy-defeated', enemyId: 'enemy-1', enemyKind: 'troll', tokensEarned: 25 },
    ]
    expect(floatersForEvents(events, state, gone, createBaselineTracker(BASELINES))).toEqual([
      { kind: 'tokens', text: '+25 T', anchor: trollAt, scale: sizeScale(25, BASELINES.tokens), critical: false },
    ])
  })

  it('shows damage at the enemy', () => {
    const events: GameEvent[] = [
      { kind: 'enemy-hit', enemyId: 'enemy-1', enemyKind: 'troll', damage: 2, critical: false },
    ]
    expect(floatersForEvents(events, state, state, createBaselineTracker(BASELINES))).toEqual([
      { kind: 'damage', text: '-2', anchor: trollAt, scale: sizeScale(2, 1), critical: false },
    ])
  })

  it('still shows damage for an enemy defeated in the same step', () => {
    const gone = state.withEnemies([])
    const events: GameEvent[] = [
      { kind: 'enemy-hit', enemyId: 'enemy-1', enemyKind: 'troll', damage: 1, critical: false },
      { kind: 'enemy-defeated', enemyId: 'enemy-1', enemyKind: 'troll', tokensEarned: 25 },
    ]
    expect(floatersForEvents(events, state, gone, createBaselineTracker(BASELINES))).toEqual([
      { kind: 'damage', text: '-1', anchor: trollAt, scale: 1, critical: false },
      { kind: 'tokens', text: '+25 T', anchor: trollAt, scale: sizeScale(25, BASELINES.tokens), critical: false },
    ])
  })

  it('shows the tokens paid for a defeated enemy at the enemy, and none for a zero payout', () => {
    const gone = state.withEnemies([])
    const paid: GameEvent[] = [
      { kind: 'enemy-defeated', enemyId: 'enemy-1', enemyKind: 'troll', tokensEarned: 25 },
    ]
    expect(floatersForEvents(paid, state, gone, createBaselineTracker(BASELINES))).toEqual([
      { kind: 'tokens', text: '+25 T', anchor: trollAt, scale: sizeScale(25, BASELINES.tokens), critical: false },
    ])
    const unpaid: GameEvent[] = [
      { kind: 'enemy-defeated', enemyId: 'enemy-1', enemyKind: 'troll', tokensEarned: 0 },
    ]
    expect(floatersForEvents(unpaid, state, gone, createBaselineTracker(BASELINES))).toEqual([])
  })

  it('ignores events for entities it cannot find and events with no number', () => {
    const events: GameEvent[] = [
      { kind: 'clod-whipped', clodId: 'clod-9', tokensEarned: 4, motivationGained: 0.2, tokensCritical: false, motivationCritical: false },
      { kind: 'enemy-hit', enemyId: 'enemy-9', enemyKind: 'troll', damage: 1, critical: false },
      { kind: 'whip-cracked', aimAngle: 0, direction: 1 },
    ]
    expect(floatersForEvents(events, state, state, createBaselineTracker(BASELINES))).toEqual([])
  })
})

describe('launchFloater', () => {
  const base = { kind: 'tokens', text: '+3 T', anchor: { x: 0, y: 0 }, scale: 1, critical: false } as const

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
