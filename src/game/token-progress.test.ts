import { describe, expect, it } from 'vitest'
import { PortProgress } from '../core'
import type { GameEvent, GameState } from '../core'
import { performDebug } from './debug'
import { createProgressRule } from './progress'
import { createProgressStealRule } from './progress-steal'
import { TEST_OFFICE_LEVELS, makeClod, makeDmcaAgent, makeInput, makeState } from './testing'
import { createTokenProgressRule, currentTokenProgressRate } from './token-progress'
import { tokenProgressPerSecond } from './token-progress-rate'
import { DEFAULT_GAME_TUNING as tuning } from './tuning'

const rule = createTokenProgressRule(tuning, TEST_OFFICE_LEVELS)
const { basePerSecond: base, perRootTokenPerSecond: perRoot } = tuning.progress.tokenMode
const { tickSeconds, stageWork } = tuning.progress

function inTokenMode(overrides: Parameters<typeof makeState>[0] = {}): GameState {
  return makeState({ progressMode: 'tokens', ...overrides })
}

const fleeing = makeClod({
  activity: { kind: 'fleeing', position: { x: 100, y: 100 }, heading: 0, secondsUntilTurn: 0 },
})

describe('token progress rate', () => {
  it('is the base rate with no tokens', () => {
    expect(tokenProgressPerSecond(inTokenMode(), tuning)).toBeCloseTo(base, 12)
  })

  it('grows with the square root of the tokens held', () => {
    const rate = tokenProgressPerSecond(inTokenMode({ tokens: 400 }), tuning)
    expect(rate).toBeCloseTo(base + 20 * perRoot, 12)
  })

  it('makes the token part larger than the base at 100 tokens', () => {
    expect(10 * perRoot).toBeGreaterThan(base)
  })

  it('is divided by the stage work', () => {
    const progress = new PortProgress({ stage: 'it-runs', completion: 0, completedStages: ['it-boots'] })
    const rate = tokenProgressPerSecond(inTokenMode({ progress }), tuning)
    expect(rate).toBeCloseTo(base / stageWork['it-runs'], 12)
  })

  it('does not depend on the number or tiers of the working Clods', () => {
    const many = [makeClod({ tier: 'ultra' }), makeClod({ id: 'clod-2', deskId: 'desk-2' })]
    expect(currentTokenProgressRate(inTokenMode({ clods: many }), tuning)).toBe(
      currentTokenProgressRate(inTokenMode(), tuning),
    )
  })

  it('is 0 with no working Clod or with an agent at the TV', () => {
    expect(currentTokenProgressRate(inTokenMode({ clods: [fleeing] }), tuning)).toBe(0)
    expect(currentTokenProgressRate(inTokenMode({ enemies: [makeDmcaAgent()] }), tuning)).toBe(0)
  })
})

describe('token progress rule', () => {
  it('does nothing in the clods mode, and the clods rule does nothing in the tokens mode', () => {
    const clods = makeState()
    expect(rule(clods, makeInput({ stepSeconds: 1 })).state).toBe(clods)
    const tokens = inTokenMode()
    const clodRule = createProgressRule(tuning, TEST_OFFICE_LEVELS)
    expect(clodRule(tokens, makeInput({ stepSeconds: 1 })).state).toBe(tokens)
  })

  it('advances every step and reports once per tick', () => {
    const half = tickSeconds / 2
    const first = rule(inTokenMode(), makeInput({ stepSeconds: half }))
    expect(first.state.progress.completion).toBeCloseTo(base * half, 12)
    expect(first.events).toEqual([])
    const second = rule(first.state, makeInput({ stepSeconds: half }))
    expect(second.events).toMatchObject([{ kind: 'office-progressed', critical: false }])
    expect(second.state.officeTick).toEqual({ seconds: 0, share: 0 })
  })

  it('multiplies a critical tick by the base multiplier', () => {
    const result = rule(inTokenMode(), makeInput({ stepSeconds: tickSeconds, random: () => 0 }))
    const expected = base * tickSeconds * tuning.critical.progress.multiplier
    expect(result.state.progress.completion).toBeCloseTo(expected, 12)
    const [event] = result.events as readonly GameEvent[]
    expect(event).toMatchObject({ kind: 'office-progressed', critical: true })
  })

  it('freezes while no Clod works', () => {
    const state = inTokenMode({ clods: [fleeing], officeTick: { seconds: 0.4, share: 0.001 } })
    expect(rule(state, makeInput({ stepSeconds: 1 })).state).toBe(state)
  })

  it('completes the stage and clears the tick', () => {
    const progress = new PortProgress({ stage: 'it-boots', completion: 0.9999, completedStages: [] })
    const result = rule(inTokenMode({ progress }), makeInput({ stepSeconds: 0.25 }))
    expect(result.state.progress.stage).toBe('it-runs')
    expect(result.state.officeTick).toEqual({ seconds: 0, share: 0 })
  })

  it('has DMCA agents steal from the token rate', () => {
    const progress = new PortProgress({ stage: 'it-boots', completion: 0.5, completedStages: [] })
    const state = inTokenMode({ progress, tokens: 100, enemies: [makeDmcaAgent()] })
    const result = createProgressStealRule(tuning)(state, makeInput({ stepSeconds: 2 }))
    const stolen = tuning.dmca.stealShareByLevel[1] * (base + 10 * perRoot) * 2
    expect(result.state.progress.completion).toBeCloseTo(0.5 - stolen, 12)
  })
})

describe('progress mode switch', () => {
  it('toggles the mode and resets every tick', () => {
    const state = makeState({
      clods: [makeClod({ progressTick: { seconds: 0.4, share: 0.001 } })],
      officeTick: { seconds: 0.2, share: 0.001 },
    })
    const command = { kind: 'toggle-progress-mode' } as const
    const on = performDebug(state, command, tuning, TEST_OFFICE_LEVELS).state
    expect(on.progressMode).toBe('tokens')
    expect(on.officeTick).toEqual({ seconds: 0, share: 0 })
    expect(on.clods[0]?.progressTick).toEqual({ seconds: 0, share: 0 })
    expect(performDebug(on, command, tuning, TEST_OFFICE_LEVELS).state.progressMode).toBe('clods')
  })
})
