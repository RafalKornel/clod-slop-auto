import { describe, expect, it } from 'vitest'
import type { ClodId } from '../core'
import type { Floater } from './floater'
import { createFloaterStore, FLOATER_LIFETIME_SECONDS, PROGRESS_TICK_SECONDS } from './floater-store'
import { INCOME_TICK_SECONDS } from './income-pops'
import { LOOK } from './palette'
import { TEST_CAPACITY, makeState } from './test-fixtures'

/** A random source that always returns `value`. */
const constant = (value: number) => () => value

const BASELINES = { motivationGain: 20, motivationLoss: 10, tokens: 5, damage: 1, progress: 0.01 }

describe('createFloaterStore', () => {
  const state = makeState()
  const hit = [{ kind: 'enemy-hit', enemyId: 'enemy-1', enemyKind: 'troll', damage: 1 }] as const

  it('keeps a floater for its lifetime from when it appears, then drops it', () => {
    const store = createFloaterStore(constant(0), BASELINES, TEST_CAPACITY)
    store.record(hit, state, state, 10)
    const born = 10 + LOOK.floaterDelayMin
    expect(store.live(10)).toHaveLength(1)
    expect(store.live(born + FLOATER_LIFETIME_SECONDS - 0.01)).toHaveLength(1)
    expect(store.live(born + FLOATER_LIFETIME_SECONDS + 0.01)).toHaveLength(0)
  })

  it('delays each floater by a random amount inside the configured range', () => {
    const early = createFloaterStore(constant(0), BASELINES, TEST_CAPACITY)
    early.record(hit, state, state, 3)
    expect(early.live(3)[0]?.bornAt).toBeCloseTo(3 + LOOK.floaterDelayMin)
    const late = createFloaterStore(constant(1), BASELINES, TEST_CAPACITY)
    late.record(hit, state, state, 3)
    expect(late.live(3)[0]?.bornAt).toBeCloseTo(3 + LOOK.floaterDelayMax)
  })

  it('launches floaters in different directions', () => {
    // Per floater: delay, angle, speed. Angles 0, 1 and 0.5 give left, right and straight up.
    const rolls = [0.5, 0, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 0.5]
    let next = 0
    const store = createFloaterStore(() => rolls[next++] ?? 0.5, BASELINES, TEST_CAPACITY)
    store.record([...hit, ...hit, ...hit], state, state, 0)
    const xs = store.live(0).map((floater) => Math.sign(Math.round(floater.velocity.x)))
    expect(xs).toEqual([-1, 1, 0])
  })

  describe('progress pop-ups', () => {
    const progressed = (clodId: ClodId, share: number) =>
      ({ kind: 'clod-progressed', clodId, share }) as const

    it('pops each working Clod once per tick, with its own fractional share', () => {
      const store = createFloaterStore(constant(0), BASELINES, TEST_CAPACITY)
      const events = [progressed('clod-1', 0.001), progressed('clod-2', 0.002), progressed('clod-3', 0.003), progressed('clod-4', 0.004)]
      // Each Clod's share is tallied from the first step; the pop comes once the tick has passed.
      store.record(events, state, state, 0)
      expect(store.live(0)).toHaveLength(0)
      store.record(events, state, state, PROGRESS_TICK_SECONDS)
      const texts = store.live(PROGRESS_TICK_SECONDS).map((floater) => floater.text)
      expect(texts).toEqual(['+0.2%', '+0.4%', '+0.6%', '+0.8%'])
    })

    it('adds up a Clod\'s share between its pops', () => {
      const store = createFloaterStore(constant(0), BASELINES, TEST_CAPACITY)
      store.record([progressed('clod-1', 0.001)], state, state, 0)
      store.record([progressed('clod-1', 0.001)], state, state, PROGRESS_TICK_SECONDS / 2)
      store.record([progressed('clod-1', 0.001)], state, state, PROGRESS_TICK_SECONDS)
      expect(store.live(PROGRESS_TICK_SECONDS).map((floater) => floater.text)).toEqual(['+0.3%'])
    })

    it('starts a new tally after each pop', () => {
      const store = createFloaterStore(constant(0), BASELINES, TEST_CAPACITY)
      store.record([progressed('clod-1', 0.01)], state, state, 0)
      store.record([progressed('clod-1', 0.01)], state, state, PROGRESS_TICK_SECONDS)
      store.record([progressed('clod-1', 0.002)], state, state, 2 * PROGRESS_TICK_SECONDS)
      expect(store.live(2 * PROGRESS_TICK_SECONDS).map((floater) => floater.text)).toEqual(['+2.0%', '+0.2%'])
    })
  })

  describe('income pop-ups', () => {
    const STEP = 1 / 60

    /** Income of one step: `tokens` earned over `seconds` of simulated time. */
    const income = (clodId: ClodId, tokens: number, seconds = 1) =>
      ({ kind: 'clod-income', clodId, tokens, seconds }) as const

    /**
     * Records one working Clod's income for `steps` steps of `rate` tokens a second, with the
     * clock `nowFor(index)`, and returns the distinct pop-ups shown.
     */
    function popsFor(rate: number, steps: number, nowFor: (index: number) => number): string[] {
      const store = createFloaterStore(constant(0), BASELINES, TEST_CAPACITY)
      const seen = new Set<Floater>()
      for (let i = 0; i < steps; i += 1) {
        const now = nowFor(i)
        store.record([income('clod-1', rate * STEP, STEP)], state, state, now)
        for (const floater of store.live(now)) seen.add(floater)
      }
      return [...seen].map((floater) => floater.text)
    }

    it('pops the whole tokens a Clod earned every tick, anchored at the Clod', () => {
      const store = createFloaterStore(constant(0), BASELINES, TEST_CAPACITY)
      store.record([income('clod-1', 0.5, 0.5)], state, state, 0)
      // The second step completes the tick, so it pops both steps' income (1 token).
      store.record([income('clod-1', 0.5, 0.5)], state, state, INCOME_TICK_SECONDS / 2)
      const floaters = store.live(INCOME_TICK_SECONDS / 2)
      expect(floaters.map((floater) => floater.text)).toEqual(['+1 T'])
      expect(floaters[0]?.kind).toBe('tokens')
      const clod = state.clodById('clod-1')
      expect(floaters[0]?.anchor).toEqual(clod === null ? null : state.office.positionOf(clod))
    })

    describe.each([
      { tier: 'free', rate: 1 },
      { tier: 'ultra', rate: 8 },
    ])('a continuously working $tier Clod at $rate per second', ({ rate }) => {
      it(`pops exactly +${rate} T each second over 5 s of 1/60 steps, despite float error`, () => {
        const texts = popsFor(rate, 5 * 60, (i) => i * STEP)
        // Pops at 1, 2, 3, 4 and 5 s. Each covers exactly 60 steps: no extra step, none lost.
        expect(texts).toEqual(Array(5).fill(`+${rate} T`))
      })

      it(`still pops exactly +${rate} T each second when the clock is irregular`, () => {
        // Several steps at one time, and clock readings that jump around the true time.
        const sameTime = popsFor(rate, 5 * 60, () => 0.25)
        const jittery = popsFor(rate, 5 * 60, (i) => i * STEP + (i % 3 === 0 ? 0.4 : -0.2))
        expect(sameTime).toEqual(Array(5).fill(`+${rate} T`))
        expect(jittery).toEqual(Array(5).fill(`+${rate} T`))
      })
    })

    it('carries the fraction over, so every token earned is shown', () => {
      const store = createFloaterStore(constant(0), BASELINES, TEST_CAPACITY)
      const seen = new Set<Floater>()
      for (const [index, tokens] of [0.75, 0.75, 0.75, 0.75].entries()) {
        const now = index * INCOME_TICK_SECONDS
        store.record([income('clod-1', tokens)], state, state, now)
        for (const floater of store.live(now)) seen.add(floater)
      }
      // Each step is one second and 0.75 tokens: 3 tokens over 4 s, one pop a second. The fraction
      // carries from pop to pop, so all three are shown and none is lost.
      expect([...seen].map((floater) => floater.text)).toEqual(['+1 T', '+1 T', '+1 T'])
    })

    it('shows nothing for a tick with no whole token, and keeps the fraction', () => {
      const store = createFloaterStore(constant(0), BASELINES, TEST_CAPACITY)
      store.record([income('clod-1', 0.25, 0.5)], state, state, 0)
      store.record([income('clod-1', 0.25, 0.5)], state, state, 0.5)
      expect(store.live(0.5)).toHaveLength(0)
      store.record([income('clod-1', 0.75, 0.5)], state, state, 1)
      store.record([income('clod-1', 0.5, 0.5)], state, state, 1.5)
      expect(store.live(1.5).map((floater) => floater.text)).toEqual(['+1 T'])
    })

    it('pops nothing for a Clod that earns nothing', () => {
      const store = createFloaterStore(constant(0), BASELINES, TEST_CAPACITY)
      for (let second = 0; second <= 10; second += 1) {
        store.record([income('clod-2', 0, 1)], state, state, second)
      }
      expect(store.live(10).map((floater) => floater.text)).toEqual([])
    })
  })
})
