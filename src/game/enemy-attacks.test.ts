import { describe, expect, it } from 'vitest'
import { Troll, type Enemy } from '../core'
import { createEnemyAttackRule } from './enemy-attacks'
import { makeInput, makePlayer, makeState } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const body = DEFAULT_GAME_TUNING.enemies.troll[1]
const STEP = 1 / 60

function troll(id: Enemy['id'], position: { x: number; y: number }, secondsUntilAttack = 0): Troll {
  return new Troll({
    id,
    variant: 'eta-guy', level: 1,
    position,
    radius: body.radius,
    health: body.maxHealth,
    maxHealth: body.maxHealth,
    activity: { kind: 'roaming', heading: 0, secondsUntilTurn: 5 },
    secondsUntilAttack,
    push: { kind: 'none' },
  })
}

// The player is at (100, 100) unless a test moves it; a troll at (100, 100) is on top of it.
function stateWith(enemies: Troll[], playerAt = { x: 110, y: 100 }) {
  return makeState({ player: makePlayer({ position: playerAt }), enemies })
}

describe('enemy attacks', () => {
  it('repels the player from a troll in reach whose attack is due', () => {
    const state = stateWith([troll('enemy-1', { x: 100, y: 100 })])
    const result = createEnemyAttackRule(DEFAULT_GAME_TUNING)(state, makeInput({ stepSeconds: STEP }))
    expect(result.state.player.repel).toEqual({ kind: 'pushed', from: { x: 100, y: 100 }, distance: body.repelDistance })
    expect(result.events).toEqual([{ kind: 'player-repelled', enemyId: 'enemy-1', enemyKind: 'troll' }])
    expect(result.state.enemies[0]?.secondsUntilAttack).toBe(body.attackIntervalSeconds)
  })

  it('does not repel a player outside reach, and the attack stays due', () => {
    const state = stateWith([troll('enemy-1', { x: 100, y: 100 })], { x: 160, y: 100 })
    const result = createEnemyAttackRule(DEFAULT_GAME_TUNING)(state, makeInput({ stepSeconds: STEP }))
    expect(result.state.player.repel).toEqual({ kind: 'none' })
    expect(result.events).toEqual([])
    expect(result.state.enemies[0]?.secondsUntilAttack).toBe(0)
  })

  it('counts the attack timer down without repelling until it is due', () => {
    const state = stateWith([troll('enemy-1', { x: 100, y: 100 }, 1)])
    const result = createEnemyAttackRule(DEFAULT_GAME_TUNING)(state, makeInput({ stepSeconds: STEP }))
    expect(result.state.player.repel).toEqual({ kind: 'none' })
    expect(result.state.enemies[0]?.secondsUntilAttack).toBeCloseTo(1 - STEP)
  })

  it('lets only one troll repel the player per step; the other waits at 0', () => {
    const state = stateWith([troll('enemy-1', { x: 100, y: 100 }), troll('enemy-2', { x: 100, y: 90 })])
    const result = createEnemyAttackRule(DEFAULT_GAME_TUNING)(state, makeInput({ stepSeconds: STEP }))
    expect(result.events).toHaveLength(1)
    expect(result.events[0]).toMatchObject({ kind: 'player-repelled', enemyId: 'enemy-1' })
    expect(result.state.enemies[1]?.secondsUntilAttack).toBe(0)
  })

  it('does not start a new push while the player is still being pushed', () => {
    const pushed = { kind: 'pushed' as const, from: { x: 100, y: 100 }, distance: body.repelDistance }
    const state = makeState({
      player: makePlayer({ position: { x: 110, y: 100 }, repel: pushed }),
      enemies: [troll('enemy-1', { x: 100, y: 100 })],
    })
    const result = createEnemyAttackRule(DEFAULT_GAME_TUNING)(state, makeInput({ stepSeconds: STEP }))
    expect(result.state.player.repel).toEqual(pushed)
    expect(result.events).toEqual([])
    expect(result.state.enemies[0]?.secondsUntilAttack).toBe(0)
  })
})
