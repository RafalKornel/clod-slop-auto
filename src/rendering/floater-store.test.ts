import { describe, expect, it } from 'vitest'
import type { ClodId } from '../core'
import type { Floater } from './floater'
import { createFloaterStore, FLOATER_LIFETIME_SECONDS } from './floater-store'
import { INCOME_TICK_SECONDS } from './income-pops'
import { LOOK } from './palette'
import { makeState } from './test-fixtures'

/** A random source that always returns `value`. */
const constant = (value: number) => () => value

const BASELINES = { tokens: 5, damage: 1, progress: 0.01 }

describe('createFloaterStore', () => {
  const state = makeState()
  const hit = [{ kind: 'enemy-hit', enemyId: 'enemy-1', enemyKind: 'troll', damage: 1 , critical: false}] as const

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
      ({ kind: 'clod-progressed', clodId, share, critical: false }) as const

    it('shows each progress tick as its own +N.N% number at the TV', () => {
      const store = createFloaterStore(constant(0), BASELINES)
      const events = [progressed('clod-1', 0.001), progressed('clod-2', 0.002), progressed('clod-3', 0.003)]
      store.record(events, state, state, 0)
      const floaters = store.live(0)
      expect(floaters.map((floater) => floater.text)).toEqual(['+0.1%', '+0.2%', '+0.3%'])
      expect(floaters[0]?.kind).toBe('progress')
      const tv = state.office.tv.bounds
      expect(floaters[0]?.anchor).toEqual({ x: tv.x + tv.width / 2, y: tv.y + tv.height / 2 })
    })

    it('shows a critical tick the same way, with the bonus already in its share', () => {
      const store = createFloaterStore(constant(0), BASELINES)
      store.record([{ kind: 'clod-progressed', clodId: 'clod-1', share: 0.003, critical: true }], state, state, 0)
      expect(store.live(0).map((floater) => [floater.text, floater.critical])).toEqual([['+0.3%', true]])
    })

    it('does not add up ticks: each event is its own number, even for the same Clod', () => {
      const store = createFloaterStore(constant(0), BASELINES)
      store.record([progressed('clod-1', 0.001)], state, state, 0)
      store.record([progressed('clod-1', 0.001)], state, state, 0.1)
      store.record([progressed('clod-1', 0.002)], state, state, 0.2)
      expect(store.live(0.2).map((floater) => floater.text)).toEqual(['+0.1%', '+0.1%', '+0.2%'])
    })

    it('shows nothing for steps with no tick', () => {
      const store = createFloaterStore(constant(0), BASELINES)
      store.record([], state, state, 0)
      expect(store.live(0)).toEqual([])
    })
  })

  describe('stolen progress pop-ups', () => {
    const stolen = {
      kind: 'progress-stolen',
      enemyId: 'enemy-2',
      enemyKind: 'dmca-agent',
      share: 0.08,
    } as const
    const progressed = { kind: 'clod-progressed', clodId: 'clod-1', share: 0.01, critical: false } as const

    it('shows a -N.N% number for stolen progress', () => {
      const store = createFloaterStore(constant(0), BASELINES)
      store.record([stolen], state, state, 0)
      expect(store.live(0).map((floater) => [floater.kind, floater.text])).toEqual([['stolen', '-8.0%']])
    })

    it('does not change the size of later progress numbers', () => {
      const store = createFloaterStore(constant(0), BASELINES)
      store.record([stolen], state, state, 0)
      store.record([progressed], state, state, 0)
      expect(store.live(0)[1]?.scale).toBe(1)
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
      const store = createFloaterStore(constant(0), BASELINES)
      const seen = new Set<Floater>()
      for (let i = 0; i < steps; i += 1) {
        const now = nowFor(i)
        store.record([income('clod-1', rate * STEP, STEP)], state, state, now)
        for (const floater of store.live(now)) seen.add(floater)
      }
      return [...seen].map((floater) => floater.text)
    }

    it('pops the whole tokens a Clod earned every tick, anchored at the Clod', () => {
      const store = createFloaterStore(constant(0), BASELINES)
      store.record([income('clod-1', 0.5, 0.5)], state, state, 0)
      // The second step completes the tick, so it pops both steps' income (1 token).
      store.record([income('clod-1', 0.5, 0.5)], state, state, INCOME_TICK_SECONDS / 2)
      const floaters = store.live(INCOME_TICK_SECONDS / 2)
      expect(floaters.map((floater) => floater.text)).toEqual(['+1 T'])
      expect(floaters[0]?.kind).toBe('tokens')
      expect(floaters[0]?.critical).toBe(false)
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
      const store = createFloaterStore(constant(0), BASELINES)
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
      const store = createFloaterStore(constant(0), BASELINES)
      store.record([income('clod-1', 0.25, 0.5)], state, state, 0)
      store.record([income('clod-1', 0.25, 0.5)], state, state, 0.5)
      expect(store.live(0.5)).toHaveLength(0)
      store.record([income('clod-1', 0.75, 0.5)], state, state, 1)
      store.record([income('clod-1', 0.5, 0.5)], state, state, 1.5)
      expect(store.live(1.5).map((floater) => floater.text)).toEqual(['+1 T'])
    })

    it('pops nothing for a Clod that earns nothing', () => {
      const store = createFloaterStore(constant(0), BASELINES)
      for (let second = 0; second <= 10; second += 1) {
        store.record([income('clod-2', 0, 1)], state, state, second)
      }
      expect(store.live(10).map((floater) => floater.text)).toEqual([])
    })
  })
})
