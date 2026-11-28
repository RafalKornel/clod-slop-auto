import { describe, expect, it } from 'vitest'
import { Troll, type Enemy } from '../core'
import { createEnemyAttackRule } from './enemy-attacks'
import { makeInput, makePlayer, makeState } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const body = DEFAULT_GAME_TUNING.enemies.troll[1]
const cooldown = DEFAULT_GAME_TUNING.repelCooldownSeconds
const rule = createEnemyAttackRule(DEFAULT_GAME_TUNING)
const STEP = 1 / 60

function troll(id: Enemy['id'], position: { x: number; y: number }): Troll {
  return new Troll({
    id,
    variant: 'eta-guy', level: 1,
    position,
    radius: body.radius,
    health: body.maxHealth,
    maxHealth: body.maxHealth,
    activity: { kind: 'roaming', heading: 0, secondsUntilTurn: 5 },
    push: { kind: 'none' },
  })
}

// The player is at (110, 100) unless a test moves it, in reach of a troll at (100, 100).
function stateWith(enemies: Troll[], playerAt = { x: 110, y: 100 }, repelCooldownSeconds = 0) {
  return makeState({ player: makePlayer({ position: playerAt, repelCooldownSeconds }), enemies })
}

const step = (state: ReturnType<typeof stateWith>, stepSeconds = STEP) => rule(state, makeInput({ stepSeconds }))

describe('enemy attacks', () => {
  it('repels the player from a troll in reach and starts the cooldown', () => {
    const result = step(stateWith([troll('enemy-1', { x: 100, y: 100 })]))
    expect(result.state.player.repel).toEqual({ kind: 'pushed', from: { x: 100, y: 100 }, distance: body.repelDistance })
    expect(result.events).toEqual([{ kind: 'player-repelled', enemyId: 'enemy-1', enemyKind: 'troll' }])
    expect(result.state.player.repelCooldownSeconds).toBe(cooldown)
  })

  it('does not repel a player outside reach, and starts no cooldown', () => {
    const result = step(stateWith([troll('enemy-1', { x: 100, y: 100 })], { x: 160, y: 100 }))
    expect(result.state.player.repel).toEqual({ kind: 'none' })
    expect(result.events).toEqual([])
    expect(result.state.player.repelCooldownSeconds).toBe(0)
  })

  it('does not pull in a player already beyond the push distance', () => {
    const huge = DEFAULT_GAME_TUNING.enemies.troll[4]
    const enemy = new Troll({ ...troll('enemy-1', { x: 100, y: 100 }), level: 4 })
    const playerAt = { x: 100 + (huge.repelDistance + huge.attackReach) / 2, y: 100 }
    const result = step(stateWith([enemy], playerAt))
    expect(result.state.player.repel).toEqual({ kind: 'none' })
    expect(result.events).toEqual([])
  })

  it('does nothing inside the cooldown and counts it down', () => {
    const result = step(stateWith([troll('enemy-1', { x: 100, y: 100 })], undefined, 1))
    expect(result.state.player.repel).toEqual({ kind: 'none' })
    expect(result.events).toEqual([])
    expect(result.state.player.repelCooldownSeconds).toBeCloseTo(1 - STEP)
  })

  it('repels again once the cooldown has passed', () => {
    const result = step(stateWith([troll('enemy-1', { x: 100, y: 100 })], undefined, STEP))
    expect(result.events).toHaveLength(1)
    expect(result.state.player.repelCooldownSeconds).toBe(cooldown)
  })

  it('shares the cooldown: another troll cannot repel inside it', () => {
    const first = step(stateWith([troll('enemy-1', { x: 100, y: 100 }), troll('enemy-2', { x: 100, y: 90 })]))
    expect(first.events).toHaveLength(1)
    expect(first.events[0]).toMatchObject({ kind: 'player-repelled', enemyId: 'enemy-1' })
    const arrived = first.state.withPlayer(first.state.player.withRepel({ kind: 'none' }))
    const second = rule(arrived, makeInput({ stepSeconds: cooldown / 2 }))
    expect(second.events).toEqual([])
  })

  it('does not start a new push while the player is still being pushed', () => {
    const pushed = { kind: 'pushed' as const, from: { x: 100, y: 100 }, distance: body.repelDistance }
    const state = makeState({
      player: makePlayer({ position: { x: 110, y: 100 }, repel: pushed }),
      enemies: [troll('enemy-1', { x: 100, y: 100 })],
    })
    const result = rule(state, makeInput({ stepSeconds: STEP }))
    expect(result.state.player.repel).toEqual(pushed)
    expect(result.events).toEqual([])
  })
})
