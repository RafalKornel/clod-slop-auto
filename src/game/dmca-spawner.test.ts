import { describe, expect, it } from 'vitest'
import { DmcaAgent, Office, PortProgress } from '../core'
import type { GameState, GameStateData } from '../core'
import { createDmcaSpawnRule } from './dmca-spawner'
import { makeClod, makeDmcaAgent, makeInput, makeState } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const rule = createDmcaSpawnRule(DEFAULT_GAME_TUNING)
const { minIntervalSeconds, maxIntervalSeconds } = DEFAULT_GAME_TUNING.dmca

/** A level 2 office with the spawn due. */
function due(overrides: Partial<GameStateData> = {}): GameState {
  const base = makeState({ dmcaSchedule: { secondsUntilNext: 0 }, ...overrides })
  return base.withOffice(new Office({ ...base.office, level: 2 }))
}

describe('DMCA spawn rule', () => {
  it('spawns one agent at the entrance, walking to the TV, and resets the timer', () => {
    let draws = 0
    const random = () => {
      draws += 1
      return 0.5
    }
    const { state, events } = rule(due(), makeInput({ random }))
    const [agent] = state.enemies
    expect(agent).toBeInstanceOf(DmcaAgent)
    expect(agent).toMatchObject({
      id: 'enemy-2',
      // The entrance (200, 290), kept inside the room for the body.
      position: { x: 200, y: 289 },
      health: 200,
      maxHealth: 200,
      activity: { kind: 'walking-to-tv', target: { x: 285, y: 40 } },
      stealTick: { seconds: 0, share: 0 },
    })
    expect(state.nextEntityNumber).toBe(3)
    expect(state.dmcaSchedule.secondsUntilNext).toBeCloseTo((minIntervalSeconds + maxIntervalSeconds) / 2)
    expect(draws).toBe(1)
    expect(events).toEqual([])
  })

  it.each([
    [2, 1],
    [3, 2],
    [4, 3],
    [5, 4],
    [7, 4],
  ] as const)('spawns a level %i agent in office level %i, fixed at spawn', (officeLevel, level) => {
    const base = makeState({ dmcaSchedule: { secondsUntilNext: 0 } })
    const state = base.withOffice(new Office({ ...base.office, level: officeLevel }))
    const { state: next } = rule(state, makeInput())
    const [agent] = next.enemies
    expect(agent).toBeInstanceOf(DmcaAgent)
    expect(agent).toMatchObject({ level, radius: DEFAULT_GAME_TUNING.enemies.dmcaAgent[level].radius, health: 200, maxHealth: 200 })
  })

  it('counts down while eligible', () => {
    const state = due({ dmcaSchedule: { secondsUntilNext: 10 } })
    const result = rule(state, makeInput({ stepSeconds: 1 }))
    expect(result.state.dmcaSchedule.secondsUntilNext).toBe(9)
    expect(result.state.enemies).toEqual([])
  })

  it('spawns whether or not any Clod is working', () => {
    const idle = due({ clods: [makeClod({ activity: { kind: 'rate-limited', remainingSeconds: 1, position: null } })] })
    expect(rule(idle, makeInput()).state.enemies).toHaveLength(1)
  })

  it.each([
    ['below the minimum office level', makeState({ dmcaSchedule: { secondsUntilNext: 0 } })],
    ['once the stage is done', due({ progress: new PortProgress({ stage: 'master-race', completion: 1, completedStages: ['master-race'] }) })],
    ['with the most agents already in', due({ enemies: [makeDmcaAgent()] })],
  ])('neither counts down nor spawns %s', (_name, state) => {
    const result = rule(state, makeInput({ stepSeconds: 1 }))
    expect(result.state).toBe(state)
  })
})
