import { describe, expect, it } from 'vitest'
import { EMPTY_SWARM_BAG, Office, PortProgress } from '../../core'
import type { GameState, TutorialWaits } from '../../core'
import { makeDmcaAgent, makeInput, makePlayer, makeState } from '../testing'
import { DEFAULT_GAME_TUNING } from '../tuning'
import { advanceWaits, holdSpawns, spawnScripted } from './scripted-spawns'

const tuning = DEFAULT_GAME_TUNING
const NO_WAITS: TutorialWaits = {
  dmcaReadySeconds: 0,
  fleeSeconds: 0,
  returnSeconds: 0,
  pauseSeconds: 0,
}

function atProgress(completion: number): PortProgress {
  return new PortProgress({ stage: 'it-boots', completion, completedStages: [] })
}

/** `makeState` at office level 3 (TV bottom at y 40), with the player at height `playerY`. */
function bigOffice(playerY: number): GameState {
  const base = makeState({
    progress: atProgress(0.1),
    player: makePlayer({ position: { x: 100, y: playerY } }),
  })
  const { office } = base
  const raised = new Office({
    level: 3,
    bounds: office.bounds,
    lockedRooms: [],
    house: office.house,
    entrances: [
      { at: { x: 200, y: 290 }, area: office.bounds },
      { at: { x: 200, y: 10 }, area: office.bounds },
    ],
    trollEntrances: office.trollEntrances,
    desks: office.desks,
    deskSpots: [],
    tv: office.tv,
    jayson: office.jayson,
    drumKit: office.drumKit,
  })
  return base.withOffice(raised)
}

function spawn(state: GameState, waits: TutorialWaits = NO_WAITS) {
  return spawnScripted(state, ['welcome', 'troll'], waits, makeInput(), tuning)
}

describe('holdSpawns', () => {
  it('holds back only the enemies not taught yet', () => {
    const state = makeState({
      trollSchedule: { secondsUntilNext: 0, swarm: EMPTY_SWARM_BAG },
      dmcaSchedule: { secondsUntilNext: 0 },
    })
    const held = holdSpawns(state, ['troll'], tuning)
    expect(held.trollSchedule.secondsUntilNext).toBe(0)
    expect(held.dmcaSchedule.secondsUntilNext).toBe(tuning.tutorial.heldDmcaSeconds)
  })
})

describe('the scripted troll', () => {
  const run = (completion: number, seen = ['welcome'] as const) =>
    spawnScripted(makeState({ progress: atProgress(completion) }), seen, NO_WAITS, makeInput(), tuning)

  it('comes at its share of the first stage', () => {
    expect(run(0.19).enemies).toHaveLength(0)
    expect(run(0.2).enemies.map((enemy) => enemy.kind)).toEqual(['troll'])
  })

  it('waits for the welcome lesson', () => {
    const state = makeState({ progress: atProgress(0.5) })
    expect(spawnScripted(state, [], NO_WAITS, makeInput(), tuning).enemies).toHaveLength(0)
  })
})

describe('the scripted DMCA agent', () => {
  it('comes from the top when the player is far below the TV', () => {
    const [agent] = spawn(bigOffice(280)).enemies
    expect(agent?.kind).toBe('dmca-agent')
    expect(agent?.position.y).toBeLessThan(100)
  })

  it('waits while the player is near the TV, until the fallback', () => {
    expect(spawn(bigOffice(100)).enemies).toHaveLength(0)
    const waited = { ...NO_WAITS, dmcaReadySeconds: tuning.tutorial.dmcaFallbackSeconds }
    expect(spawn(bigOffice(100), waited).enemies).toHaveLength(1)
  })

  it('does not come in a small office', () => {
    const state = makeState({
      progress: atProgress(0.1),
      player: makePlayer({ position: { x: 100, y: 280 } }),
    })
    expect(spawn(state).enemies).toHaveLength(0)
  })
})

describe('advanceWaits', () => {
  it('counts while the condition holds and starts over when it breaks', () => {
    const state = makeState({ enemies: [makeDmcaAgent()] })
    const waits = advanceWaits(state, { ...NO_WAITS, dmcaReadySeconds: 4, pauseSeconds: 3 }, 1, tuning)
    expect(waits.dmcaReadySeconds).toBe(0)
    expect(waits.pauseSeconds).toBe(2)
  })
})
