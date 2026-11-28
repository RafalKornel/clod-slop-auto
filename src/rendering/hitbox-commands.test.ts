import { describe, expect, it } from 'vitest'
import { Player, Troll, type GameState } from '../core'
import { hitboxCommands } from './hitbox-commands'
import { HITBOX } from './palette'
import type { HitBoxes } from './render-config'
import { TEST_CONFIG, makeDmcaAgent, makeState, makeSubagent } from './test-fixtures'

const BOXES: HitBoxes = {
  clod: { width: 40, height: 40 },
  subagent: TEST_CONFIG.hitBoxes.subagent,
  enemy: {
    troll: { 1: { width: 36, height: 36 }, 2: { width: 36, height: 36 }, 3: { width: 36, height: 36 }, 4: { width: 36, height: 36 } },
    dmcaAgent: { 1: { width: 30, height: 34 }, 2: { width: 30, height: 34 }, 3: { width: 30, height: 34 }, 4: { width: 30, height: 34 } },
  },
}

function withSwing(state: GameState): GameState {
  return state.withPlayer(
    new Player({
      ...state.player,
      whip: { kind: 'swinging', aimAngle: 0, startAngle: -0.5, arcWidth: 2, direction: 1, range: 60, progress: 0.2, hitIds: [] },
    }),
  )
}

describe('hitboxCommands', () => {
  it('draws each Clod hit rectangle centred on its seat', () => {
    const state = makeState()
    const desk = state.office.desks[0]
    if (desk === undefined) throw new Error('no desk')
    expect(hitboxCommands(state, BOXES)).toContainEqual({
      kind: 'rect',
      bounds: { x: desk.seat.x - 20, y: desk.seat.y - 20, width: 40, height: 40 },
      color: HITBOX.clod,
    })
  })

  it('draws each troll hit rectangle centred on its body', () => {
    const base = makeState()
    const troll = new Troll({
      id: 'enemy-1',
      variant: 'eta-guy', level: 1,
      position: { x: 50, y: 60 },
      radius: 10,
      health: 3,
      maxHealth: 3,
      secondsUntilAttack: 0,
      push: { kind: 'none' },
      activity: { kind: 'walking', target: { x: 50, y: 60 }, clodId: 'clod-1' },
    })
    const state = base.withEnemies([troll])
    expect(hitboxCommands(state, BOXES)).toContainEqual({
      kind: 'rect',
      bounds: { x: 32, y: 42, width: 36, height: 36 },
      color: HITBOX.enemy,
    })
  })

  it('draws each troll hit rectangle at the size of its level', () => {
    const boxes: HitBoxes = {
      clod: { width: 40, height: 40 },
      subagent: TEST_CONFIG.hitBoxes.subagent,
      enemy: {
        troll: { 1: { width: 36, height: 36 }, 2: { width: 42, height: 42 }, 3: { width: 48, height: 48 }, 4: { width: 68, height: 68 } },
        dmcaAgent: BOXES.enemy.dmcaAgent,
      },
    }
    const troll = new Troll({
      id: 'enemy-1',
      variant: 'eta-guy',
      level: 3,
      position: { x: 50, y: 60 },
      radius: 16,
      health: 3,
      maxHealth: 3,
      secondsUntilAttack: 0,
      push: { kind: 'none' },
      activity: { kind: 'walking', target: { x: 50, y: 60 }, clodId: 'clod-1' },
    })
    expect(hitboxCommands(makeState().withEnemies([troll]), boxes)).toContainEqual({
      kind: 'rect',
      bounds: { x: 26, y: 36, width: 48, height: 48 },
      color: HITBOX.enemy,
    })
  })

  it('draws each DMCA agent hit rectangle centred on its body, at the size of its level', () => {
    const boxes: HitBoxes = {
      clod: { width: 40, height: 40 },
      subagent: TEST_CONFIG.hitBoxes.subagent,
      enemy: {
        troll: BOXES.enemy.troll,
        dmcaAgent: { 1: { width: 38, height: 38 }, 2: { width: 42, height: 42 }, 3: { width: 46, height: 46 }, 4: { width: 50, height: 50 } },
      },
    }
    const agent = makeDmcaAgent({ position: { x: 50, y: 60 }, level: 3, radius: 15 })
    expect(hitboxCommands(makeState().withEnemies([agent]), boxes)).toContainEqual({
      kind: 'rect',
      bounds: { x: 27, y: 37, width: 46, height: 46 },
      color: HITBOX.enemy,
    })
  })

  it('draws each subagent hit rectangle at the size of its model', () => {
    const state = makeState().withSubagents([makeSubagent({ model: 'opus', position: { x: 50, y: 60 } })])
    expect(hitboxCommands(state, BOXES)).toContainEqual({
      kind: 'rect',
      bounds: { x: 40, y: 50, width: 20, height: 20 },
      color: HITBOX.subagent,
    })
  })

  it('draws the player body as a circle', () => {
    const state = makeState()
    expect(hitboxCommands(state, BOXES)).toContainEqual({
      kind: 'circle',
      center: state.player.position,
      radius: state.player.radius,
      color: HITBOX.player,
    })
  })

  it('draws the swing sector only while swinging', () => {
    expect(hitboxCommands(makeState(), BOXES).some((c) => c.kind === 'wedge')).toBe(false)
    const wedges = hitboxCommands(withSwing(makeState()), BOXES).filter((c) => c.kind === 'wedge')
    expect(wedges).toHaveLength(1)
    const [wedge] = wedges
    if (wedge?.kind !== 'wedge') throw new Error('no wedge')
    expect(wedge.radius).toBe(60)
    expect(wedge.endAngle - wedge.startAngle).toBeCloseTo(2)
    expect(wedge.startAngle).toBeCloseTo(0 - 2 / 4)
  })
})
