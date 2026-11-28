import { describe, expect, it } from 'vitest'
import { Clod, DmcaAgent, EMPTY_HOUSE, Office, Subagent, Troll } from '../core'
import type { Enemy, GameState, Subagent as SubagentType } from '../core'
import { applyOfficeLevel } from '../game'
import { DEFAULT_PHYSICS_TUNING, createPhysicsSystem } from '../physics'
import { createOfficeState } from './office-layout'
import { OFFICE_LEVELS } from './office-levels'

const STEP = 1 / 60
const STEPS = 300
const SUBAGENTS = 240
/**
 * How much slower the crowd may move with the walls than with none. Measured on a desktop
 * (2026-11): about 7 ms a step with the walls against about 4.5 ms with none (mostly the
 * subagents pushing each other apart), so paths and wall collision cost about 10 microseconds per
 * walking body. Compared with the same crowd, not with a clock budget, so a slow or busy test
 * machine does not fail it.
 */
const WALL_COST_FACTOR = 3

/**
 * The worst case for paths: the full apartment, every body far from its goal with walls between.
 * Eight trolls (two of them huge) and four DMCA agents walk from the shed, six Clods walk back to
 * their seats from the shed, and 240 subagents start in the shed with their owners' seats in
 * other rooms.
 */
function crowdedState(): GameState {
  let state = createOfficeState()
  for (let level = 2; level <= OFFICE_LEVELS.length; level += 1) {
    const layout = OFFICE_LEVELS[level - 1]
    if (layout === undefined) throw new Error(`no level ${level}`)
    state = applyOfficeLevel(state, level, layout)
  }
  const { desks } = state.office
  const clods = desks.map(
    (desk, index) =>
      new Clod({
        id: `clod-${index + 1}`,
        deskId: desk.id,
        tier: 'free',
        motivation: 1,
        activity: { kind: 'returning', position: { x: 40 + index * 30, y: 500 } },
        frenzy: { kind: 'calm' },
      }),
  )
  const trolls: Enemy[] = Array.from({ length: 8 }, (_, index) => {
    const radius = index < 2 ? 26 : 10
    const seat = desks[index % desks.length]?.seat ?? { x: 1040, y: 340 }
    return new Troll({
      id: `enemy-${index + 1}`,
      variant: 'eta-guy',
      level: index < 2 ? 4 : 1,
      position: { x: 40 + index * 60, y: 505 },
      radius,
      health: 100,
      maxHealth: 100,
      secondsUntilAttack: 0,
      push: { kind: 'none' },
      activity: { kind: 'walking', target: { x: seat.x, y: seat.y - 36 }, clodId: `clod-${(index % desks.length) + 1}` },
    })
  })
  const agents: Enemy[] = Array.from({ length: 4 }, (_, index) => new DmcaAgent({
    id: `enemy-${20 + index}`,
    level: 4,
    position: { x: 600 + index * 40, y: 505 },
    radius: 17,
    health: 200,
    maxHealth: 200,
    secondsUntilAttack: 0,
    push: { kind: 'none' },
    activity: { kind: 'walking-to-tv', target: { x: 380, y: 40 } },
    stealTick: { seconds: 0, share: 0 },
  }))
  const subagents: SubagentType[] = Array.from({ length: SUBAGENTS }, (_, index) => {
    const owner = index % desks.length
    const seat = desks[owner]?.seat ?? { x: 0, y: 0 }
    return new Subagent({
      id: `subagent-${100 + index}`,
      ownerId: `clod-${owner + 1}`,
      model: 'haiku',
      position: { x: 20 + (index % 40) * 22, y: 470 + Math.floor(index / 40) * 10 },
      target: seat,
      remainingSeconds: 1000,
    })
  })
  return state.withClods(clods).withEnemies([...trolls, ...agents]).withSubagents(subagents)
}

/** Mean physics step time in milliseconds over `STEPS` steps from `start`. */
function meanStepMs(start: GameState): number {
  const physics = createPhysicsSystem(DEFAULT_PHYSICS_TUNING)
  let state = start
  const began = performance.now()
  for (let step = 0; step < STEPS; step += 1) {
    state = physics(state, { actions: [], stepSeconds: STEP, random: () => 0.5 }).state
  }
  return (performance.now() - began) / STEPS
}

describe('path cost', () => {
  it('keeps a crowded physics step with paths round every wall close to one with no walls', () => {
    const crowded = crowdedState()
    const open = crowded.withOffice(new Office({ ...crowded.office, house: EMPTY_HOUSE }))
    // The walls first, with every path cache still empty.
    const walls = meanStepMs(crowded)
    const none = meanStepMs(open)
    expect(walls).toBeLessThan(none * WALL_COST_FACTOR)
  }, 60_000)
})
