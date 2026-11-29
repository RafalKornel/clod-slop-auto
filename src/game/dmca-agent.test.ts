import { describe, expect, it } from 'vitest'
import { PortProgress } from '../core'
import type { GameState } from '../core'
import { createGameSystem } from './game-system'
import {
  makeClod,
  makeDmcaAgent,
  makeInput,
  makePlayer,
  makeState,
  TEST_OFFICE_LEVELS,
} from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'
import { whipStats } from './whip-stats'

const system = createGameSystem(DEFAULT_GAME_TUNING, TEST_OFFICE_LEVELS)

describe('DMCA agent in the game system', () => {
  it('blocks progress and steals it while at the TV, leaving income and motivation alone', () => {
    const progress = new PortProgress({ stage: 'it-boots', completion: 0.5, completedStages: [] })
    const robbed = makeState({ progress, enemies: [makeDmcaAgent()] })
    const free = makeState({ progress })
    const withAgent = system(robbed, makeInput({ stepSeconds: 1 }))
    const without = system(free, makeInput({ stepSeconds: 1 }))
    expect(withAgent.state.progress.completion).toBeLessThan(0.5)
    expect(withAgent.events.some((event) => event.kind === 'office-progressed')).toBe(false)
    expect(withAgent.events.some((event) => event.kind === 'progress-stolen')).toBe(true)
    expect(withAgent.state.tokens).toBe(without.state.tokens)
    expect(withAgent.state.clods[0]?.motivation).toBe(without.state.clods[0]?.motivation)
  })

  it('is defeated by the whip and pays no tokens', () => {
    let state: GameState = makeState({
      clods: [],
      enemies: [makeDmcaAgent({ position: { x: 100, y: 110 }, health: 1 })],
      player: makePlayer(),
    })
    const first = system(state, makeInput({ actions: [{ kind: 'whip', aim: { kind: 'facing' } }] }))
    state = first.state
    const second = system(state, makeInput({ stepSeconds: whipStats(DEFAULT_GAME_TUNING, 0).swingSeconds }))
    expect(second.state.enemies).toEqual([])
    expect(second.state.tokens).toBe(0)
    expect([...first.events, ...second.events]).toContainEqual({
      kind: 'enemy-defeated',
      enemyId: 'enemy-1',
      enemyKind: 'dmca-agent',
      tokensEarned: 0,
    })
  })

  it('never takes a Clod', () => {
    const agent = makeDmcaAgent({
      position: { x: 100, y: 100 },
      activity: { kind: 'walking-to-tv', target: { x: 285, y: 40 } },
    })
    const result = system(makeState({ clods: [makeClod()], enemies: [agent] }), makeInput())
    expect(result.state.enemies[0]?.activity.kind).toBe('walking-to-tv')
    expect(result.state.claimedClodIds().size).toBe(0)
    expect(result.events.some((event) => event.kind === 'clod-drained')).toBe(false)
  })
})
