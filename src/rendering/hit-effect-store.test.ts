import { describe, expect, it } from 'vitest'
import { Clod } from '../core'
import { CLOD_HIT_SECONDS } from './hit-effect'
import { createHitEffectStore } from './hit-effect-store'
import { LOOK } from './palette'
import { makeState } from './test-fixtures'

describe('createHitEffectStore', () => {
  const state = makeState()
  const drained = [
    { kind: 'clod-drained', clodId: 'clod-1', enemyId: 'enemy-1', enemyKind: 'troll', motivationLost: 0.1 , critical: false},
  ] as const
  const repelled = [{ kind: 'player-repelled', enemyId: 'enemy-1', enemyKind: 'troll' }] as const

  it('records a Clod hit with its target and the time it started', () => {
    const store = createHitEffectStore()
    store.record(drained, state, state, 5)
    // Enemy at (200, 100) to the Clod's seat at (96, 80), as a unit vector.
    const [effect] = store.live(5)
    expect(effect).toMatchObject({ enemyId: 'enemy-1', target: { kind: 'clod', clodId: 'clod-1' }, startedAt: 5 })
    expect(effect?.direction.x).toBeCloseTo(-0.982, 3)
    expect(effect?.direction.y).toBeCloseTo(-0.189, 3)
  })

  it('records a player push aimed at the player', () => {
    const store = createHitEffectStore()
    store.record(repelled, state, state, 5)
    const [effect] = store.live(5)
    expect(effect?.target).toEqual({ kind: 'player' })
    expect(effect?.startedAt).toBe(5)
  })

  it('records a hit on a Clod that has just started fleeing', () => {
    const fleeing = state.withClods([
      new Clod({
        id: 'clod-1',
        deskId: 'desk-1',
        tier: 'free',
        motivation: 0.4,
        activity: { kind: 'fleeing', position: { x: 150, y: 120 }, heading: 0, secondsUntilTurn: 2 },
        frenzy: { kind: 'calm' },
      }),
    ])
    const store = createHitEffectStore()
    store.record(drained, state, fleeing, 5)
    expect(store.live(5)).toHaveLength(1)
    expect(store.live(5)[0]?.target).toEqual({ kind: 'clod', clodId: 'clod-1' })
  })

  it('keeps a Clod hit for the whole Clod reaction', () => {
    const store = createHitEffectStore()
    store.record(drained, state, state, 5)
    expect(store.live(5 + CLOD_HIT_SECONDS - 0.01)).toHaveLength(1)
    expect(store.live(5 + CLOD_HIT_SECONDS + 0.001)).toHaveLength(0)
    expect(store.live(5)).toHaveLength(0)
  })

  it('drops a push on the player once the lunge is over', () => {
    const store = createHitEffectStore()
    store.record(repelled, state, state, 5)
    expect(store.live(5 + LOOK.hitEffectSeconds - 0.01)).toHaveLength(1)
    expect(store.live(5 + LOOK.hitEffectSeconds)).toHaveLength(0)
  })

  it('replaces the running effect of the same enemy and target with a newer one', () => {
    const store = createHitEffectStore()
    store.record(drained, state, state, 5)
    store.record(drained, state, state, 5.1)
    expect(store.live(5.1)).toEqual([expect.objectContaining({ startedAt: 5.1 })])
  })

  it('keeps the Clod hit running when the same enemy then pushes the player', () => {
    const store = createHitEffectStore()
    store.record([...drained, ...repelled], state, state, 5)
    expect(store.live(5).map((effect) => effect.target.kind)).toEqual(['clod', 'player'])
  })

  it('keeps effects of different enemies apart', () => {
    const store = createHitEffectStore()
    store.record(drained, state, state, 5)
    store.record([{ kind: 'player-repelled', enemyId: 'enemy-2', enemyKind: 'troll' }], state, state, 5)
    expect(store.live(5)).toHaveLength(2)
  })

  it('ignores events that are not hits', () => {
    const store = createHitEffectStore()
    store.record([{ kind: 'enemy-hit', enemyId: 'enemy-1', enemyKind: 'troll', damage: 1 , critical: false}], state, state, 5)
    expect(store.live(5)).toEqual([])
  })
})
