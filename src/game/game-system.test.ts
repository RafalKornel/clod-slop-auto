import { describe, expect, it } from 'vitest'
import { Player } from '../core'
import type { GameState } from '../core'
import { createGameSystem } from './game-system'
import {
  makeClod,
  makeInput,
  makePlayer,
  makeState,
  makeSubagent,
  TEST_OFFICE_LEVELS,
} from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'
import { whipStats } from './whip-stats'

const system = createGameSystem(DEFAULT_GAME_TUNING, TEST_OFFICE_LEVELS)

describe('game system', () => {
  it('lets an idle Clod drain, flee and stall progress until whipped', () => {
    let state: GameState = makeState({ clods: [makeClod({ motivation: 0.05 })] })
    for (let i = 0; i < 60; i += 1) {
      state = system(state, makeInput({ stepSeconds: 0.1 })).state
    }
    expect(state.clods[0]?.activity.kind).toBe('fleeing')
    const stalled = state.progress.completion
    state = system(state, makeInput({ stepSeconds: 1 })).state
    expect(state.progress.completion).toBe(stalled)

    const cracked = system(
      state,
      makeInput({ actions: [{ kind: 'whip', aim: { kind: 'facing' } }] }),
    )
    // The facing whip reaches the seat only once the sweep passes it, at the end of the swing.
    const whipped = system(cracked.state, makeInput({ stepSeconds: whipStats(DEFAULT_GAME_TUNING, 0).swingSeconds }))
    expect(whipped.state.clods[0]?.activity.kind).toBe('working')
    expect(whipped.events).toContainEqual(
      expect.objectContaining({ kind: 'clod-whipped', tokensEarned: 10 }),
    )
  })

  it('adds one stack per accepted press, including on the step a swing starts', () => {
    const press = makeInput({ actions: [{ kind: 'whip', aim: { kind: 'facing' } }] })
    const first = system(makeState({ clods: [] }), press)
    expect(first.state.player.speedBoost).toMatchObject({ kind: 'boosted', stacks: 1 })

    const ignored = system(first.state, press)
    expect(ignored.state.player.speedBoost).toMatchObject({ kind: 'boosted', stacks: 1 })
    expect(ignored.events.some((event) => event.kind === 'whip-cracked')).toBe(false)

    const { swingSeconds } = whipStats(DEFAULT_GAME_TUNING, 0)
    const ready = system(ignored.state, makeInput({ stepSeconds: swingSeconds }))
    const second = system(ready.state, press)
    expect(second.state.player.speedBoost).toMatchObject({ kind: 'boosted', stacks: 2 })
    expect(second.events).toContainEqual(expect.objectContaining({ kind: 'whip-cracked' }))
  })

  it('keeps stacking at every level when each swing is pressed as soon as the last ends', () => {
    const { unlockLevel } = DEFAULT_GAME_TUNING.whip.auto
    const press = makeInput({ actions: [{ kind: 'whip', aim: { kind: 'facing' } }] })
    for (let level = 0; level < unlockLevel; level += 1) {
      let state: GameState = makeState({ clods: [], player: makePlayer({ whipLevel: level }) })
      for (let swings = 0; swings < DEFAULT_GAME_TUNING.whip.speedBoost.maxStacks; swings += 1) {
        state = system(state, press).state
        while (state.player.whip.kind === 'swinging') state = system(state, makeInput()).state
      }
      expect(state.player.speedBoost).toMatchObject({
        kind: 'boosted',
        stacks: DEFAULT_GAME_TUNING.whip.speedBoost.maxStacks,
      })
    }
  })

  it('stacks from the auto attack at every level that has it, with no presses', () => {
    const { auto, upgrade, speedBoost } = DEFAULT_GAME_TUNING.whip
    for (let level = auto.unlockLevel; level <= upgrade.maxLevel; level += 1) {
      let state: GameState = makeState({ player: makePlayer({ whipLevel: level }) })
      for (let step = 0; step < 120; step += 1) state = system(state, makeInput({ stepSeconds: 1 / 60 })).state
      expect(state.player.speedBoost).toMatchObject({ kind: 'boosted', stacks: speedBoost.maxStacks })
    }
  })

  it('keeps stacking at the slowest whip when each swing is pressed half a second late', () => {
    const press = makeInput({ actions: [{ kind: 'whip', aim: { kind: 'facing' } }] })
    let state: GameState = makeState({ clods: [] })
    for (let swings = 0; swings < DEFAULT_GAME_TUNING.whip.speedBoost.maxStacks; swings += 1) {
      state = system(state, press).state
      while (state.player.whip.kind === 'swinging') state = system(state, makeInput()).state
      state = system(state, makeInput({ stepSeconds: 0.5 })).state
    }
    expect(state.player.speedBoost).toMatchObject({
      kind: 'boosted',
      stacks: DEFAULT_GAME_TUNING.whip.speedBoost.maxStacks,
    })
  })

  it('whips and buys in one step in a sensible order', () => {
    // At (140, 125) both desks are within interaction range (and the whip still reaches desk 1).
    const base = makeState({ tokens: 12, clods: [makeClod({ motivation: 0.1 })] })
    const state = base.withPlayer(new Player({ ...base.player, position: { x: 140, y: 125 } }))
    const result = system(
      state,
      makeInput({
        actions: [{ kind: 'whip', aim: { kind: 'point', target: { x: 100, y: 100 } } }, { kind: 'buy-clod', deskId: 'desk-2' }],
      }),
    )
    // Purchase runs first with 12 tokens (price 20), so it is rejected.
    expect(result.events).toContainEqual({
      kind: 'purchase-rejected',
      reason: 'not-enough-tokens',
    })
    // The sweep reaches desk 1's seat at the end of the swing.
    const swung = system(result.state, makeInput({ stepSeconds: whipStats(DEFAULT_GAME_TUNING, 0).swingSeconds }))
    // The hit, plus the steady income of the swing (a little longer than before the speed cut).
    expect(swung.state.tokens).toBe(12 + 10 + 3)
  })

  it('does not pay a Clod that runs out of motivation this step', () => {
    const state = makeState({ clods: [makeClod({ motivation: 0.05 })] })
    const result = system(state, makeInput({ stepSeconds: 1 }))
    expect(result.state.clods[0]?.activity.kind).toBe('fleeing')
    expect(result.state.tokens).toBe(0)
    expect(result.state.tokenRemainder).toBe(0)
  })

  it('lets a subagent earn for its whole life, then discards it', () => {
    const subagents = [makeSubagent({ model: 'sonnet', remainingSeconds: 1 })]
    let state: GameState = makeState({ subagents })
    let earned = 0
    for (let i = 0; i < 120; i += 1) {
      const result = system(state, makeInput())
      state = result.state
      for (const event of result.events) {
        if (event.kind === 'clod-income') earned += event.tokens
      }
    }
    // Two seconds of the free Clod (5 per second) and one of the sonnet (1 per second).
    expect(earned).toBeCloseTo(11, 9)
    expect(state.subagents).toEqual([])
  })

  it('does not mutate its input', () => {
    const state = makeState()
    const copy = structuredClone(state)
    system(state, makeInput())
    expect(state).toEqual(copy)
  })
})
