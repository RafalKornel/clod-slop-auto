import { describe, expect, it } from 'vitest'
import { createFloaterStore, FLOATER_LIFETIME_SECONDS } from './floater-store'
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

  it('adds progress pop-ups from the change in completion', () => {
    const store = createFloaterStore(constant(0), BASELINES)
    const later = state.withProgress(state.progress.withCompletion(0.02))
    store.record([], state, later, 1)
    expect(store.live(1).map((floater) => floater.text)).toEqual(['+2%'])
  })
})
