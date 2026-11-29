import { describe, expect, it } from 'vitest'
import { Player, Troll, type GameState, type PlayerData } from '../core'
import { makeClod, makePlayer, makeState } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'
import { clodWhipReach, findWhipTarget, planSwing } from './whip-aim'
import { whipStats } from './whip-stats'

const tuning = DEFAULT_GAME_TUNING
const { arcWidth } = tuning.whip
const range = tuning.whip.range
const UP = -Math.PI / 2

/** Player at (100, 140) facing up. desk-1 seat (100, 100), desk-2 seat (200, 100). */
function withPlayer(overrides: Partial<PlayerData>): GameState {
  const base = makeState()
  return base.withPlayer(new Player({ ...base.player, ...overrides }))
}

function troll(id: Troll['id'], x: number, y: number): Troll {
  return new Troll({
    id,
    variant: 'eta-guy', level: 1,
    position: { x, y },
    radius: 10,
    health: 3,
    maxHealth: 3,    push: { kind: 'none' },
    activity: { kind: 'spamming', clodId: 'clod-1', secondsUntilHit: 0 },
  })
}

describe('clodWhipReach', () => {
  const halfBox = Math.max(tuning.whip.clodHitBox.width, tuning.whip.clodHitBox.height) / 2

  it('is the whip range plus half the Clod box', () => {
    expect(clodWhipReach(withPlayer({ whipLevel: 0 }), tuning)).toBe(whipStats(tuning, 0).range + halfBox)
  })

  it('grows with the whip level', () => {
    expect(clodWhipReach(withPlayer({ whipLevel: 2 }), tuning)).toBe(whipStats(tuning, 2).range + halfBox)
  })
})

describe('planSwing with no target', () => {
  it('swings symmetrically about the facing', () => {
    const state = makeState({ clods: [] })
    const plan = planSwing(state, tuning, range, arcWidth, 1)
    expect(plan.aimAngle).toBeCloseTo(UP)
    expect(plan.startAngle).toBeCloseTo(UP - arcWidth / 2)
  })

  it('follows the facing for each direction', () => {
    const state = (facing: 'right' | 'down' | 'left') =>
      withPlayer({ facing, position: { x: 100, y: 140 } })
    expect(planSwing(state('right').withClods([]), tuning, range, arcWidth, 1).aimAngle).toBeCloseTo(0)
    expect(planSwing(state('down').withClods([]), tuning, range, arcWidth, 1).aimAngle).toBeCloseTo(Math.PI / 2)
    expect(planSwing(state('left').withClods([]), tuning, range, arcWidth, 1).aimAngle).toBeCloseTo(Math.PI)
  })

  it('ignores a Clod that is out of reach', () => {
    // Seat 80 away: the reach is the whip range plus half the Clod's box.
    const state = makeState({ player: makePlayer({ position: { x: 100, y: 180 } }) })
    const plan = planSwing(state, tuning, range, arcWidth, 1)
    expect(plan.aimAngle).toBeCloseTo(UP)
  })
})

describe('planSwing with a target', () => {
  it('points at a Clod in reach and starts a quarter arc behind the aim', () => {
    const plan = planSwing(makeState(), tuning, range, arcWidth, 1)
    expect(plan.aimAngle).toBeCloseTo(UP)
    expect(plan.startAngle).toBeCloseTo(UP - arcWidth / 4)
  })

  it('turns to a Clod behind the player', () => {
    const state = withPlayer({ position: { x: 100, y: 60 } })
    const plan = planSwing(state, tuning, range, arcWidth, 1)
    expect(plan.aimAngle).toBeCloseTo(Math.PI / 2)
  })

  it('turns to a Clod off to the side', () => {
    const state = withPlayer({ position: { x: 120, y: 100 } })
    const plan = planSwing(state, tuning, range, arcWidth, 1)
    // The seat at (100, 100) is 20 to the left of the player at (120, 100).
    expect(plan.aimAngle).toBeCloseTo(Math.PI)
  })

  it('points at a Clod on the edge of reach and not beyond it', () => {
    const halfBox = Math.max(tuning.whip.clodHitBox.width, tuning.whip.clodHitBox.height) / 2
    const reach = range + halfBox
    const edge = withPlayer({ position: { x: 100, y: 100 + reach } })
    expect(planSwing(edge, tuning, range, arcWidth, 1).aimAngle).toBeCloseTo(UP)
    const beyond = withPlayer({ position: { x: 100, y: 100 + reach + 1 } })
    expect(planSwing(beyond.withClods([]), tuning, range, arcWidth, 1).aimAngle).toBeCloseTo(UP)
  })

  it('takes the facing when the target is on the player', () => {
    const state = withPlayer({ position: { x: 100, y: 100 }, facing: 'right' })
    expect(planSwing(state, tuning, range, arcWidth, 1).aimAngle).toBeCloseTo(0)
  })
})

describe('findWhipTarget precedence', () => {
  it('picks an enemy in reach over a closer Clod', () => {
    // A Clod seat 40 away; a troll 50 away, straight to the right.
    const state = makeState({
      player: makePlayer({ position: { x: 100, y: 140 } }),
      enemies: [troll('enemy-1', 150, 140)],
    })
    expect(findWhipTarget(state, tuning, range)).toEqual({ x: 150, y: 140 })
  })

  it('picks the nearest enemy when there are several', () => {
    const state = makeState({
      enemies: [troll('enemy-1', 100, 60), troll('enemy-2', 100, 120)],
    })
    expect(findWhipTarget(state, tuning, range)).toEqual({ x: 100, y: 120 })
  })

  it('picks the nearest Clod when there are no enemies in reach', () => {
    const state = makeState({
      clods: [
        makeClod({ id: 'clod-1', deskId: 'desk-1' }),
        makeClod({ id: 'clod-2', deskId: 'desk-2' }),
      ],
      player: makePlayer({ position: { x: 190, y: 140 } }),
    })
    expect(findWhipTarget(state, tuning, range)).toEqual({ x: 200, y: 100 })
  })

  it('picks the Clod with the lowest motivation when several are in reach', () => {
    // Player at (150, 130): desk-1 seat (100, 100) and desk-2 (200, 100) are equally far.
    const state = makeState({
      clods: [
        makeClod({ id: 'clod-1', deskId: 'desk-1', motivation: 0.8 }),
        makeClod({ id: 'clod-2', deskId: 'desk-2', motivation: 0.3 }),
      ],
      player: makePlayer({ position: { x: 150, y: 130 } }),
    })
    expect(findWhipTarget(state, tuning, range)).toEqual({ x: 200, y: 100 })
  })

  it('picks the nearer Clod when several share the lowest motivation', () => {
    const state = makeState({
      clods: [
        makeClod({ id: 'clod-1', deskId: 'desk-1', motivation: 0.3 }),
        makeClod({ id: 'clod-2', deskId: 'desk-2', motivation: 0.3 }),
      ],
      player: makePlayer({ position: { x: 190, y: 140 } }),
    })
    expect(findWhipTarget(state, tuning, range)).toEqual({ x: 200, y: 100 })
  })

  it('keeps the enemy first even when a Clod has lower motivation', () => {
    const state = makeState({
      clods: [makeClod({ id: 'clod-1', deskId: 'desk-1', motivation: 0 })],
      enemies: [troll('enemy-1', 150, 140)],
    })
    expect(findWhipTarget(state, tuning, range)).toEqual({ x: 150, y: 140 })
  })

  it('ignores an enemy out of reach and takes a Clod instead', () => {
    const state = makeState({
      enemies: [troll('enemy-1', 100, -200)],
    })
    expect(findWhipTarget(state, tuning, range)).toEqual({ x: 100, y: 100 })
  })

  it('is null with nothing in reach', () => {
    const state = makeState({ clods: [], enemies: [] })
    expect(findWhipTarget(state, tuning, range)).toBeNull()
  })
})
