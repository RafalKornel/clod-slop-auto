import { describe, expect, it } from 'vitest'
import type { ClodId } from '../core'
import { createFloaterStore, FLOATER_LIFETIME_SECONDS, PROGRESS_TICK_SECONDS } from './floater-store'
import { LOOK } from './palette'
import { makeState } from './test-fixtures'

/** A random source that always returns `value`. */
const constant = (value: number) => () => value

const BASELINES = { motivationGain: 0.2, motivationLoss: 0.1, tokens: 5, damage: 1, progress: 0.01 }

describe('createFloaterStore', () => {
  const state = makeState()
  const hit = [{ kind: 'enemy-hit', enemyId: 'enemy-1', enemyKind: 'troll', damage: 1 }] as const

  it('keeps a floater for its lifetime from when it appears, then drops it', () => {
    const store = createFloaterStore(constant(0), BASELINES)
    store.record(hit, state, state, 10)
    const born = 10 + LOOK.floaterDelayMin
    expect(store.live(10)).toHaveLength(1)
    expect(store.live(born + FLOATER_LIFETIME_SECONDS - 0.01)).toHaveLength(1)
    expect(store.live(born + FLOATER_LIFETIME_SECONDS + 0.01)).toHaveLength(0)
  })

  it('delays each floater by a random amount inside the configured range', () => {
    const early = createFloaterStore(constant(0), BASELINES)
    early.record(hit, state, state, 3)
    expect(early.live(3)[0]?.bornAt).toBeCloseTo(3 + LOOK.floaterDelayMin)
    const late = createFloaterStore(constant(1), BASELINES)
    late.record(hit, state, state, 3)
    expect(late.live(3)[0]?.bornAt).toBeCloseTo(3 + LOOK.floaterDelayMax)
  })

  it('launches floaters in different directions', () => {
    // Per floater: delay, angle, speed. Angles 0, 1 and 0.5 give left, right and straight up.
    const rolls = [0.5, 0, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 0.5]
    let next = 0
    const store = createFloaterStore(() => rolls[next++] ?? 0.5, BASELINES)
    store.record([...hit, ...hit, ...hit], state, state, 0)
    const xs = store.live(0).map((floater) => Math.sign(Math.round(floater.velocity.x)))
    expect(xs).toEqual([-1, 1, 0])
  })

  describe('progress pop-ups', () => {
    const progressed = (clodId: ClodId, share: number) =>
      ({ kind: 'clod-progressed', clodId, share }) as const

    it('pops each working Clod once per tick, with its own fractional share', () => {
      const store = createFloaterStore(constant(0), BASELINES)
      const events = [progressed('clod-1', 0.001), progressed('clod-2', 0.002), progressed('clod-3', 0.003), progressed('clod-4', 0.004)]
      // Each Clod's share is tallied from the first step; the pop comes once the tick has passed.
      store.record(events, state, state, 0)
      expect(store.live(0)).toHaveLength(0)
      store.record(events, state, state, PROGRESS_TICK_SECONDS)
      const texts = store.live(PROGRESS_TICK_SECONDS).map((floater) => floater.text)
      expect(texts).toEqual(['+0.2%', '+0.4%', '+0.6%', '+0.8%'])
    })

    it('adds up a Clod\'s share between its pops', () => {
      const store = createFloaterStore(constant(0), BASELINES)
      store.record([progressed('clod-1', 0.001)], state, state, 0)
      store.record([progressed('clod-1', 0.001)], state, state, PROGRESS_TICK_SECONDS / 2)
      store.record([progressed('clod-1', 0.001)], state, state, PROGRESS_TICK_SECONDS)
      expect(store.live(PROGRESS_TICK_SECONDS).map((floater) => floater.text)).toEqual(['+0.3%'])
    })

    it('starts a new tally after each pop', () => {
      const store = createFloaterStore(constant(0), BASELINES)
      store.record([progressed('clod-1', 0.01)], state, state, 0)
      store.record([progressed('clod-1', 0.01)], state, state, PROGRESS_TICK_SECONDS)
      store.record([progressed('clod-1', 0.002)], state, state, 2 * PROGRESS_TICK_SECONDS)
      expect(store.live(2 * PROGRESS_TICK_SECONDS).map((floater) => floater.text)).toEqual(['+2.0%', '+0.2%'])
    })
  })
})
