import { describe, expect, it } from 'vitest'
import { DmcaAgent, PortProgress } from '../core'
import type { GameEvent, GameState } from '../core'
import { createProgressStealRule, currentProgressStealRate } from './progress-steal'
import { makeClod, makeDmcaAgent, makeInput, makeState } from './testing'
import { tokenProgressPerSecond } from './token-progress-rate'
import { DEFAULT_GAME_TUNING } from './tuning'

const rule = createProgressStealRule(DEFAULT_GAME_TUNING)
const { stealShareByLevel, popSeconds } = DEFAULT_GAME_TUNING.dmca
const stealShare = stealShareByLevel[1]

function at(completion: number, completedStages: PortProgress['completedStages'] = []) {
  return new PortProgress({ stage: 'it-runs', completion, completedStages })
}

function robbed(overrides: Parameters<typeof makeState>[0] = {}): GameState {
  return makeState({ enemies: [makeDmcaAgent()], progress: at(0.5, ['it-boots']), ...overrides })
}

function tickOf(state: GameState) {
  const [agent] = state.enemies
  if (!(agent instanceof DmcaAgent)) throw new Error('no agent')
  return agent.stealTick
}

describe('progress steal rule', () => {
  it('removes the level 1 share times the office rate', () => {
    const state = robbed({ tokens: 400 })
    const rate = tokenProgressPerSecond(state, DEFAULT_GAME_TUNING)
    const result = rule(state, makeInput({ stepSeconds: 2 }))
    expect(result.state.progress.completion).toBeCloseTo(0.5 - stealShare * rate * 2, 12)
    expect(result.state.progress.completedStages).toEqual(['it-boots'])
  })

  it('takes more on a higher level: its own share of the office rate', () => {
    const state = robbed({ enemies: [makeDmcaAgent({ level: 4 })] })
    const rate = tokenProgressPerSecond(state, DEFAULT_GAME_TUNING)
    const result = rule(state, makeInput({ stepSeconds: 2 }))
    expect(result.state.progress.completion).toBeCloseTo(0.5 - stealShareByLevel[4] * rate * 2, 12)
    expect(stealShareByLevel[4]).toBeGreaterThan(stealShareByLevel[3])
    expect(stealShareByLevel[3]).toBeGreaterThan(stealShareByLevel[2])
    expect(stealShareByLevel[2]).toBeGreaterThan(stealShareByLevel[1])
  })

  it('reports the removed share once per pop-up tick', () => {
    let state = robbed()
    const rate = tokenProgressPerSecond(state, DEFAULT_GAME_TUNING)
    const events: GameEvent[] = []
    for (let step = 0; step < 5; step += 1) {
      const result = rule(state, makeInput({ stepSeconds: popSeconds / 5 }))
      expect(result.events).toHaveLength(step === 4 ? 1 : 0)
      state = result.state
      events.push(...result.events)
    }
    expect(events).toEqual([
      {
        kind: 'progress-stolen',
        enemyId: 'enemy-1',
        enemyKind: 'dmca-agent',
        share: expect.closeTo(stealShare * rate * popSeconds, 12),
      },
    ])
    expect(tickOf(state)).toEqual({ seconds: 0, share: 0 })
  })

  it('never goes below the stage start, and reports only what it removed', () => {
    const state = robbed({ progress: at(0.0001, ['it-boots']) })
    const result = rule(state, makeInput({ stepSeconds: popSeconds }))
    expect(result.state.progress.completion).toBe(0)
    expect(result.state.progress.stage).toBe('it-runs')
    expect(result.events).toEqual([expect.objectContaining({ share: 0.0001 })])
    expect(rule(result.state, makeInput({ stepSeconds: popSeconds })).events).toEqual([])
  })

  it('steals the same whether or not the Clods are working', () => {
    const idle = robbed({
      clods: [makeClod({ activity: { kind: 'rate-limited', remainingSeconds: 1, position: null } })],
    })
    const working = robbed({ clods: [makeClod()] })
    const input = makeInput({ stepSeconds: 1 })
    const completion = rule(idle, input).state.progress.completion
    expect(completion).toBeLessThan(0.5)
    expect(completion).toBeCloseTo(rule(working, input).state.progress.completion, 12)
  })

  it('steals nothing while the agent is far, and drops its tick', () => {
    const far = makeDmcaAgent({ position: { x: 200, y: 290 }, stealTick: { seconds: 0.4, share: 0.001 } })
    const result = rule(robbed({ enemies: [far] }), makeInput({ stepSeconds: 1 }))
    expect(result.state.progress.completion).toBe(0.5)
    expect(tickOf(result.state)).toEqual({ seconds: 0, share: 0 })
    expect(result.events).toEqual([])
  })

  it('steals nothing once the game is won', () => {
    const state = robbed({ progress: at(1, ['it-runs']) })
    const result = rule(state, makeInput({ stepSeconds: 1 }))
    expect(result.state.progress.completion).toBe(1)
    expect(result.events).toEqual([])
  })

  it('lets every near agent steal its own share', () => {
    const state = robbed({ enemies: [makeDmcaAgent(), makeDmcaAgent({ id: 'enemy-9' })] })
    const rate = tokenProgressPerSecond(state, DEFAULT_GAME_TUNING)
    const result = rule(state, makeInput({ stepSeconds: popSeconds }))
    expect(result.state.progress.completion).toBeCloseTo(0.5 - 2 * stealShare * rate * popSeconds, 12)
    expect(result.events).toHaveLength(2)
  })
})

describe('current progress steal rate', () => {
  it('is zero with no agent', () => {
    expect(currentProgressStealRate(makeState({ progress: at(0.5, ['it-boots']) }), DEFAULT_GAME_TUNING)).toBe(0)
  })

  it('is zero when the only agent is far from the TV', () => {
    const far = makeDmcaAgent({ position: { x: 200, y: 290 } })
    expect(currentProgressStealRate(robbed({ enemies: [far] }), DEFAULT_GAME_TUNING)).toBe(0)
  })

  it('is the level 1 share times the office rate for one near agent', () => {
    const state = robbed({ tokens: 400 })
    const rate = tokenProgressPerSecond(state, DEFAULT_GAME_TUNING)
    expect(currentProgressStealRate(state, DEFAULT_GAME_TUNING)).toBeCloseTo(stealShare * rate, 12)
  })

  it('sums the shares of agents of different levels', () => {
    const state = robbed({
      enemies: [makeDmcaAgent({ level: 1 }), makeDmcaAgent({ id: 'enemy-9', level: 4 })],
    })
    const rate = tokenProgressPerSecond(state, DEFAULT_GAME_TUNING)
    expect(currentProgressStealRate(state, DEFAULT_GAME_TUNING)).toBeCloseTo(
      (stealShareByLevel[1] + stealShareByLevel[4]) * rate,
      12,
    )
  })

  it('is zero once the stage is done', () => {
    const state = robbed({ progress: at(1, ['it-runs']) })
    expect(currentProgressStealRate(state, DEFAULT_GAME_TUNING)).toBe(0)
  })

  it('is zero when the stage has no progress yet', () => {
    const state = robbed({ progress: at(0, ['it-boots']) })
    expect(currentProgressStealRate(state, DEFAULT_GAME_TUNING)).toBe(0)
  })
})
