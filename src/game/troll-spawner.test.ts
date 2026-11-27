import { describe, expect, it } from 'vitest'
import { Troll } from '../core'
import type { GameState, GameStateData } from '../core'
import { createEnemyRule } from './enemies'
import { makeClod, makeInput, makeState } from './testing'
import { spawnForOfficeLevel, createTrollSpawnRule } from './troll-spawner'
import { DEFAULT_GAME_TUNING } from './tuning'
import type { GameTuning, TrollSpawn } from './tuning'

// The office-level-1 entry: its level weights only ever pick level 1 (radius 10).
const LEVEL_ONE = DEFAULT_GAME_TUNING.troll.byOfficeLevel[0]

/** Default tuning with one spawn entry (cap 10, unless overridden) and a group spacing. */
function tuningWith(spawn: Partial<TrollSpawn>, groupSpacing = 24): GameTuning {
  return {
    ...DEFAULT_GAME_TUNING,
    troll: {
      byOfficeLevel: [{ ...LEVEL_ONE, maxSimultaneous: 10, ...spawn }],
      groupSpacing,
    },
  }
}

/** The default state's desks 1 and 2 (seats at (100, 100) and (200, 100)) with the Clods given. */
function twoClods() {
  return [makeClod(), makeClod({ id: 'clod-2', deskId: 'desk-2' })]
}

function threeClods() {
  return [...twoClods(), makeClod({ id: 'clod-3', deskId: 'desk-1' })]
}

function trollWith(id: Troll['id'], activity: Troll['activity']): Troll {
  return new Troll({
    id,
    variant: 'eta-guy',
    level: 1,
    position: { x: 0, y: 0 },
    radius: 10,
    health: 100,
    maxHealth: 100,
    secondsUntilAttack: 0,
    activity,
  })
}

function due(overrides: Partial<GameStateData> = {}): GameState {
  return makeState({ trollSchedule: { secondsUntilNext: 0 }, ...overrides })
}

describe('group spawning', () => {
  it('spawns the rolled group side by side at the entrance, spacing apart', () => {
    const state = due({ clods: threeClods() })
    const rule = createTrollSpawnRule(tuningWith({ groupSizeWeights: [0, 0, 1] }))
    const result = rule(state, makeInput({ random: () => 0.5 }))
    expect(result.state.enemies.map((enemy) => enemy.position)).toEqual([
      { x: 176, y: 290 },
      { x: 200, y: 290 },
      { x: 224, y: 290 },
    ])
  })

  it('keeps every spawned troll inside the room, allowing for its radius', () => {
    const state = due({ clods: threeClods() })
    const rule = createTrollSpawnRule(tuningWith({ groupSizeWeights: [0, 0, 1] }, 500))
    const result = rule(state, makeInput({ random: () => 0.5 }))
    expect(result.state.enemies.map((enemy) => enemy.position.x)).toEqual([10, 200, 390])
  })

  it('clips the group to the room left under the cap', () => {
    const state = due({
      clods: threeClods(),
      enemies: [trollWith('enemy-5', { kind: 'roaming', heading: 0, secondsUntilTurn: 0 })],
    })
    const rule = createTrollSpawnRule(tuningWith({ maxSimultaneous: 3, groupSizeWeights: [0, 0, 1] }))
    const result = rule(state, makeInput({ random: () => 0.5 }))
    expect(result.state.enemies).toHaveLength(3)
    expect(result.state.enemies.slice(1).map((enemy) => enemy.position.x)).toEqual([188, 212])
  })

  it('spawns nothing when the cap is already reached, and never a negative count', () => {
    const state = due({
      clods: threeClods(),
      enemies: [
        trollWith('enemy-5', { kind: 'roaming', heading: 0, secondsUntilTurn: 0 }),
        trollWith('enemy-6', { kind: 'roaming', heading: 0, secondsUntilTurn: 0 }),
      ],
    })
    const rule = createTrollSpawnRule(tuningWith({ maxSimultaneous: 1, groupSizeWeights: [0, 0, 1] }))
    const result = rule(state, makeInput())
    expect(result.state.enemies).toHaveLength(2)
    expect(result.state.nextEntityNumber).toBe(state.nextEntityNumber)
  })
})

describe('Clod choice', () => {
  it('gives each spawned troll a different unclaimed Clod', () => {
    const state = due({ clods: threeClods() })
    const rule = createTrollSpawnRule(tuningWith({ groupSizeWeights: [0, 0, 1] }))
    const result = rule(state, makeInput({ random: () => 0 }))
    expect(result.state.enemies.map((enemy) => enemy.clodId)).toEqual(['clod-1', 'clod-2', 'clod-3'])
  })

  it('sends the trolls left without a free Clod roaming', () => {
    const state = due({ clods: twoClods() })
    const rule = createTrollSpawnRule(tuningWith({ groupSizeWeights: [0, 0, 0, 1] }))
    const result = rule(state, makeInput({ random: () => 0 }))
    expect(result.state.enemies.map((enemy) => enemy.activity.kind)).toEqual([
      'walking',
      'walking',
      'roaming',
      'roaming',
    ])
  })

  it('spawns nothing without an unclaimed Clod, roaming trolls included', () => {
    const state = due({
      clods: [makeClod()],
      enemies: [trollWith('enemy-5', { kind: 'walking', target: { x: 0, y: 0 }, clodId: 'clod-1' })],
    })
    const rule = createTrollSpawnRule(tuningWith({ groupSizeWeights: [0, 1] }))
    const result = rule(state, makeInput())
    expect(result.state.enemies).toHaveLength(1)
    expect(result.state.trollSchedule.secondsUntilNext).toBeGreaterThan(0)
  })

  it('lets a roaming troll take a free Clod once its owner leaves it', () => {
    const state = due({ clods: twoClods() })
    const rule = createTrollSpawnRule(tuningWith({ groupSizeWeights: [0, 0, 1] }))
    const spawned = rule(state, makeInput({ random: () => 0 })).state
    const roamer = spawned.enemies[2]
    expect(roamer?.activity.kind).toBe('roaming')
    const freed = spawned.withoutEnemy('enemy-2')
    const followed = createEnemyRule(DEFAULT_GAME_TUNING)(freed, makeInput({ random: () => 0.5 })).state
    const picked = followed.enemies.find((enemy) => enemy.id === roamer?.id)
    expect(picked?.clodId).toBe('clod-1')
    expect(picked?.activity.kind).toBe('walking')
  })
})

describe('draws and ids', () => {
  it('gives each spawned troll its own id and advances the entity counter past them', () => {
    const state = due({ clods: threeClods() })
    const rule = createTrollSpawnRule(tuningWith({ groupSizeWeights: [0, 0, 1] }))
    const result = rule(state, makeInput({ random: () => 0.5 }))
    expect(result.state.enemies.map((enemy) => enemy.id)).toEqual(['enemy-2', 'enemy-3', 'enemy-4'])
    expect(result.state.nextEntityNumber).toBe(5)
  })

  it('draws the interval, the group size, then three rolls per troll of the rolled group, even when the cap clips it', () => {
    // Group of 2, one troll allowed: 2 + 3 * 2 = 8 draws, the second troll's rolls unused.
    const draws = [0.5, 0, 0, 0.99, 0, 0, 0.99, 0]
    let calls = 0
    const random = () => draws[calls++] ?? 0
    const state = due({
      clods: twoClods(),
      enemies: [trollWith('enemy-5', { kind: 'roaming', heading: 0, secondsUntilTurn: 0 })],
    })
    const rule = createTrollSpawnRule(tuningWith({ maxSimultaneous: 2, groupSizeWeights: [0, 1] }))
    const result = rule(state, makeInput({ random }))
    expect(calls).toBe(8)
    expect(result.state.enemies).toHaveLength(2)
    const spawned = result.state.enemies[1]
    expect(spawned instanceof Troll && spawned.variant).toBe('fake-download-guy')
  })

  it('draws every roll and resets the timer when no Clod is free', () => {
    let calls = 0
    const random = () => {
      calls++
      return 0.5
    }
    const state = due({
      clods: [makeClod()],
      enemies: [trollWith('enemy-5', { kind: 'walking', target: { x: 0, y: 0 }, clodId: 'clod-1' })],
    })
    const rule = createTrollSpawnRule(tuningWith({ groupSizeWeights: [0, 1] }))
    rule(state, makeInput({ random }))
    expect(calls).toBe(2 + 3 * 2)
  })
})

describe('spawnForOfficeLevel', () => {
  it('picks the entry of each office level, with the last entry for levels above the list', () => {
    const byLevel = DEFAULT_GAME_TUNING.troll.byOfficeLevel
    const maxima = [1, 2, 3, 4, 5, 6, 9].map((level) => spawnForOfficeLevel(byLevel, level).maxSimultaneous)
    expect(maxima).toEqual([2, 4, 6, 9, 12, 12, 12])
    expect(spawnForOfficeLevel(byLevel, 5).groupSizeWeights).toEqual([1, 2, 2, 1])
  })
})
