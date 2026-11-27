import { describe, expect, it } from 'vitest'
import type { GameState, SpeedBoost, StepResult } from '../core'
import { createSpeedBoostRule } from './speed-boost'
import { makeInput, makePlayer, makeState } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const rule = createSpeedBoostRule(DEFAULT_GAME_TUNING)
const boost = DEFAULT_GAME_TUNING.whip.speedBoost
const whipAction = { kind: 'whip' as const, aim: { kind: 'facing' as const } }
const swingInput = makeInput({ actions: [whipAction] })
const idleInput = (stepSeconds: number) => makeInput({ stepSeconds })

/** The boost on the player, which must be boosted for these tests. */
function boostedOf(state: GameState): Extract<SpeedBoost, { readonly kind: 'boosted' }> {
  const current = state.player.speedBoost
  if (current.kind !== 'boosted') throw new Error('expected a speed boost')
  return current
}

function fresh(whipLevel = 0): GameState {
  return makeState({ player: makePlayer({ whipLevel }) })
}

function swing(state: GameState): StepResult {
  return rule(state, swingInput)
}

describe('speed boost rule', () => {
  it('starts with one stack and the full duration after a swing', () => {
    const { state } = swing(fresh())
    expect(boostedOf(state)).toMatchObject({
      kind: 'boosted',
      stacks: 1,
      secondsLeft: boost.durationSeconds,
    })
    expect(state.player.speedMultiplier).toBeCloseTo(1 + boost.bonusPerStack)
  })

  it('adds a stack per swing and stops at the maximum', () => {
    let state = fresh()
    for (let i = 0; i < boost.maxStacks + 2; i += 1) {
      state = swing(state).state
    }
    expect(boostedOf(state).stacks).toBe(boost.maxStacks)
  })

  it('grows the multiplier with stacks, and with the whip level', () => {
    const full = [1.3, 1.39, 1.48, 1.57, 1.66]
    full.forEach((multiplier, level) => {
      const three = [1, 2, 3].reduce((state) => swing(state).state, fresh(level))
      expect(three.player.speedMultiplier).toBeCloseTo(multiplier)
    })
  })

  it('treats whip levels above the maximum as the maximum', () => {
    const maxLevel = DEFAULT_GAME_TUNING.whip.upgrade.maxLevel
    const over = swing(fresh(99)).state
    const atMax = swing(fresh(maxLevel)).state
    expect(over.player.speedMultiplier).toBeCloseTo(atMax.player.speedMultiplier)
  })

  it('counts several whip actions in one step as one swing', () => {
    const many = rule(
      fresh(),
      makeInput({ actions: [whipAction, { ...whipAction }, whipAction] }),
    )
    expect(boostedOf(many.state).stacks).toBe(1)
  })

  it('gives no stack for a press mid-swing, and keeps counting down', () => {
    const boosted = swing(fresh()).state
    const swinging = boosted.withPlayer(
      boosted.player.startSwing({ aimAngle: 0, startAngle: 0, arcWidth: 1, direction: 1, range: 40 }),
    )
    const stepSeconds = boost.durationSeconds / 2
    const pressed = rule(swinging, makeInput({ actions: [whipAction], stepSeconds })).state
    expect(boostedOf(pressed).stacks).toBe(1)
    expect(boostedOf(pressed).secondsLeft).toBeCloseTo(boost.durationSeconds / 2)
  })

  it('gives no boost for a press mid-swing without one', () => {
    const swinging = makeState({
      player: makePlayer().startSwing({ aimAngle: 0, startAngle: 0, arcWidth: 1, direction: 1, range: 40 }),
    })
    expect(swing(swinging).state.player.speedBoost).toEqual({ kind: 'none' })
  })

  it('counts down without a swing and ends with all stacks together', () => {
    const boosted = swing(swing(fresh()).state).state
    const halfway = rule(boosted, idleInput(boost.durationSeconds / 2)).state
    expect(boostedOf(halfway).secondsLeft).toBeCloseTo(boost.durationSeconds / 2)
    expect(boostedOf(halfway).stacks).toBe(2)

    const expired = rule(halfway, idleInput(boost.durationSeconds / 2)).state
    expect(expired.player.speedBoost).toEqual({ kind: 'none' })
    expect(expired.player.speedMultiplier).toBe(1)
  })

  it('expires exactly at the duration despite float error', () => {
    const boosted = swing(fresh()).state
    const expired = rule(boosted, idleInput(boost.durationSeconds)).state
    expect(expired.player.speedBoost).toEqual({ kind: 'none' })
  })

  it('restarts the timer on a new swing and keeps counting stacks', () => {
    const boosted = swing(fresh()).state
    const later = rule(boosted, idleInput(boost.durationSeconds / 2)).state
    const again = swing(later).state
    expect(boostedOf(again)).toMatchObject({
      stacks: 2,
      secondsLeft: boost.durationSeconds,
    })
  })

  it('leaves the state alone when there is no boost and no swing', () => {
    const state = fresh()
    const result = rule(state, idleInput(0.1))
    expect(result.state).toBe(state)
    expect(result.events).toEqual([])
  })

  it('emits no events', () => {
    expect(swing(fresh()).events).toEqual([])
  })
})
