import { describe, expect, it } from 'vitest'
import { Troll } from '../core'
import type { GameState } from '../core'
import { createFrenzyRule } from './frenzy'
import { createGameSystem } from './game-system'
import { makeClod, makeInput, makeState, TEST_OFFICE_LEVELS } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const rule = createFrenzyRule(DEFAULT_GAME_TUNING)
const { durationSeconds, cooldownSeconds, passiveMultiplier } = DEFAULT_GAME_TUNING.frenzy
const ACTIVITIES = [
  { kind: 'working' },
  { kind: 'fleeing', position: { x: 150, y: 60 }, heading: 0, secondsUntilTurn: 1 },
  { kind: 'returning', position: { x: 150, y: 60 } },
  { kind: 'rate-limited', remainingSeconds: 3, position: null },
] as const

describe('frenzy rule', () => {
  it('counts down a frenzy whatever the Clod is doing', () => {
    for (const activity of ACTIVITIES) {
      const state = makeState({ clods: [makeClod({ activity }).startFrenzy(durationSeconds)] })
      const after = rule(state, makeInput({ stepSeconds: 1 })).state.clods[0]
      expect(after?.frenzy).toEqual({ kind: 'frenzied', remainingSeconds: durationSeconds - 1 })
      expect(after?.activity).toEqual(activity)
    }
  })

  it('moves to the cooldown from tuning, then to calm, with no events', () => {
    const state = makeState({ clods: [makeClod().startFrenzy(1)] })
    const cooling = rule(state, makeInput({ stepSeconds: 1 }))
    expect(cooling.state.clods[0]?.frenzy).toEqual({
      kind: 'cooling-down',
      remainingSeconds: cooldownSeconds,
    })
    const calm = rule(cooling.state, makeInput({ stepSeconds: cooldownSeconds }))
    expect(calm.state.clods[0]?.frenzy).toEqual({ kind: 'calm' })
    expect([...cooling.events, ...calm.events]).toEqual([])
  })
})

describe('frenzy in the game system', () => {
  const system = createGameSystem(DEFAULT_GAME_TUNING, TEST_OFFICE_LEVELS)

  it('pays the multiplied steady income for the whole duration, then the normal rate', () => {
    let state: GameState = makeState({
      clods: [makeClod({ tier: 'ultra' }).startFrenzy(durationSeconds)],
    })
    const stepSeconds = 0.5
    for (let elapsed = 0; elapsed < durationSeconds; elapsed += stepSeconds) {
      state = system(state, makeInput({ stepSeconds })).state
    }
    const { tokensPerSecond } = DEFAULT_GAME_TUNING.tiers.ultra
    expect(state.tokens).toBe(tokensPerSecond * passiveMultiplier * durationSeconds)
    expect(state.clods[0]?.frenzy.kind).toBe('cooling-down')
    const after = system(state, makeInput({ stepSeconds: 1 })).state
    expect(after.tokens - state.tokens).toBe(tokensPerSecond)
  })

  const spammingTroll = new Troll({
    id: 'enemy-1',
    position: { x: 120, y: 100 },
    radius: 10,
    health: 100,
    maxHealth: 100,
    activity: { kind: 'spamming', clodId: 'clod-1', secondsUntilHit: 0 },
    secondsUntilAttack: 10,
    push: { kind: 'none' },
    variant: 'eta-guy',
    level: 1,
  })

  it('ends a frenzy on an enemy hit, starting the cooldown', () => {
    const state = makeState({
      clods: [makeClod().startFrenzy(durationSeconds)],
      enemies: [spammingTroll],
    })
    const result = system(state, makeInput({ stepSeconds: 0.5 }))
    expect(result.events).toContainEqual(expect.objectContaining({ kind: 'clod-drained' }))
    expect(result.state.clods[0]?.frenzy).toEqual({
      kind: 'cooling-down',
      remainingSeconds: cooldownSeconds - 0.5,
    })
  })

  it('does not restart a running cooldown on an enemy hit', () => {
    const state = makeState({
      clods: [makeClod().startFrenzy(durationSeconds).endFrenzy(2)],
      enemies: [spammingTroll],
    })
    const result = system(state, makeInput({ stepSeconds: 0.5 }))
    expect(result.state.clods[0]?.frenzy).toEqual({ kind: 'cooling-down', remainingSeconds: 1.5 })
  })
})
