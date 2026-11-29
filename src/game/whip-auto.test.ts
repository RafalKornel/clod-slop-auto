import { describe, expect, it } from 'vitest'
import type { GameAction, GameState, TutorialCard } from '../core'
import { makeClod, makeInput, makePlayer, makeState, makeSubagent, withoutCriticals } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'
import { createWhipRule, startsSwing } from './whip'
import { findSwingTarget } from './whip-aim'
import { whipStats } from './whip-stats'

const tuning = withoutCriticals(DEFAULT_GAME_TUNING)
const { whip } = tuning
const rule = createWhipRule(tuning)
const PRESS: GameAction = { kind: 'whip', aim: { kind: 'facing' } }
const HOLD: GameAction = { kind: 'whip-held' }
const AUTO = whip.auto.unlockLevel

/** Default state with the whip at `level`: Clod 1 sits 40 units above the player, in reach. */
function atLevel(level: number): GameState {
  return makeState({ player: makePlayer({ whipLevel: level }), clods: [makeClod({ motivation: 0.2 })] })
}

/** `state` after the running lash got to `progress` of its length. */
function lashedTo(state: GameState, progress: number): GameState {
  const started = rule(state, makeInput({ stepSeconds: 0 })).state
  const { swingSeconds } = whipStats(tuning, state.player.whipLevel)
  return rule(started, makeInput({ stepSeconds: swingSeconds * progress })).state
}

describe('auto attack', () => {
  it('lashes without a press while something is in reach', () => {
    const result = rule(atLevel(AUTO), makeInput())
    expect(result.events[0]).toMatchObject({ kind: 'whip-cracked', direction: 1 })
  })

  it('halves its speed: a lash takes the multiplier times as long as the same whip without it', () => {
    const base = (whip.swingSeconds - whip.upgrade.swingSecondsStep * AUTO) / 0.67
    expect(whipStats(tuning, AUTO).swingSeconds).toBeCloseTo(base * whip.auto.swingSecondsMultiplier)
    expect(whip.auto.swingSecondsMultiplier).toBe(2)
  })

  it('is not there below its level', () => {
    expect(rule(atLevel(AUTO - 1), makeInput()).events).toEqual([])
  })

  it('stays ready with nothing in reach, and a press does not lash', () => {
    const empty = atLevel(AUTO).withClods([])
    const result = rule(empty, makeInput({ actions: [PRESS] }))
    expect(result.events).toEqual([])
    expect(result.state.player.whip).toEqual({ kind: 'ready' })
  })

  it('chains a backhand late in a lash, then a forehand again', () => {
    const late = lashedTo(atLevel(AUTO), whip.backhand.windowStart + 0.05)
    const back = rule(late, makeInput())
    expect(back.events[0]).toMatchObject({ kind: 'whip-cracked', direction: -1 })
    const { swingSeconds } = whipStats(tuning, AUTO)
    const backLate = rule(back.state, makeInput({ stepSeconds: swingSeconds * 0.9 })).state
    expect(rule(backLate, makeInput()).events[0]).toMatchObject({ kind: 'whip-cracked', direction: 1 })
  })

  it('stops after the running lash once nothing is in reach', () => {
    const late = lashedTo(atLevel(AUTO), 0.9).withClods([])
    const result = rule(late, makeInput({ stepSeconds: whipStats(tuning, AUTO).swingSeconds }))
    expect(result.state.player.whip).toEqual({ kind: 'ready' })
  })

  it('also lashes at a subagent when nothing else is in reach', () => {
    const state = atLevel(AUTO)
      .withClods([])
      .withSubagents([makeSubagent({ position: { x: 100, y: 110 } })])
    const { range } = whipStats(tuning, AUTO)
    expect(findSwingTarget(state, tuning, range)).toEqual({ x: 100, y: 110 })
    expect(rule(state, makeInput()).events[0]).toMatchObject({ kind: 'whip-cracked' })
  })

  it('does not aim at a subagent below its level', () => {
    const state = atLevel(AUTO - 1)
      .withClods([])
      .withSubagents([makeSubagent({ position: { x: 100, y: 110 } })])
    expect(findSwingTarget(state, tuning, whipStats(tuning, AUTO - 1).range)).toBeNull()
  })

  it('waits while a tutorial card only explains, and lashes during a task', () => {
    const card = (mode: 'explain' | 'task'): TutorialCard => ({
      kind: 'step',
      lesson: 'backhand',
      id: 'backhand-try',
      mode,
      number: 1,
      count: 1,
      subject: { kind: 'none' },
    })
    const during = (mode: 'explain' | 'task') => {
      const state = atLevel(AUTO)
      const waits = { dmcaReadySeconds: 0, fleeSeconds: 0, returnSeconds: 0, pauseSeconds: 0 }
      return state.withTutorial({ kind: 'on', seen: [], card: card(mode), waits })
    }
    expect(rule(during('explain'), makeInput()).events).toEqual([])
    expect(rule(during('task'), makeInput()).events[0]).toMatchObject({ kind: 'whip-cracked' })
  })

  it('charges as soon as the button is held, from ready', () => {
    const result = rule(atLevel(AUTO), makeInput({ actions: [PRESS, HOLD] }))
    expect(result.events[0]).toMatchObject({ kind: 'whip-cracked' })
    expect(result.state.player.charge).toMatchObject({ kind: 'building', level: 'none' })
  })

  it('charges alongside a running lash without breaking it off', () => {
    const swinging = lashedTo(atLevel(AUTO), 0.2)
    const result = rule(swinging, makeInput({ actions: [HOLD], stepSeconds: 0.01 }))
    expect(result.state.player.whip).toMatchObject({ kind: 'swinging', charge: { kind: 'building' } })
    expect(result.state.player.speedMultiplier).toBeCloseTo(whip.charge.walkMultiplier)
  })

  it('lashes while charging', () => {
    const charging = rule(atLevel(AUTO).withClods([]), makeInput({ actions: [HOLD] })).state
    expect(charging.player.whip.kind).toBe('charging')
    const inReach = charging.withClods(atLevel(AUTO).clods)
    const result = rule(inReach, makeInput({ actions: [HOLD], stepSeconds: 5 }))
    expect(result.events.map((event) => event.kind).slice(0, 2)).toEqual(['whip-charged', 'whip-cracked'])
    expect(result.state.player.whip).toMatchObject({ kind: 'swinging', charge: { level: 'overcharged' } })
  })

  it('keeps the charge when a lash ends', () => {
    const started = rule(atLevel(AUTO), makeInput({ actions: [HOLD], stepSeconds: 0 })).state
    const { swingSeconds } = whipStats(tuning, AUTO)
    const result = rule(started.withClods([]), makeInput({ actions: [HOLD], stepSeconds: swingSeconds }))
    expect(result.state.player.whip).toMatchObject({ kind: 'charging' })
  })

  it('spins on release in the middle of a lash, without a new lash', () => {
    const started = rule(atLevel(AUTO), makeInput({ actions: [HOLD], stepSeconds: 0 })).state
    const charged = started.withPlayer(started.player.withCharge({ seconds: 5, level: 'charged', walkMultiplier: 0.6 }))
    expect(startsSwing(charged, makeInput(), tuning)).toBe(false)
    const result = rule(charged, makeInput())
    expect(result.events[0]).toMatchObject({ kind: 'whip-spun', power: 'charged' })
    expect(result.state.player.whip.kind).toBe('spinning')
  })

  it('lets an unfilled charge go without cutting the lash', () => {
    const started = rule(atLevel(AUTO), makeInput({ actions: [HOLD], stepSeconds: 0 })).state
    const result = rule(started, makeInput({ stepSeconds: 0.01 }))
    expect(result.state.player.whip).toMatchObject({ kind: 'swinging', charge: { kind: 'none' } })
  })
})
