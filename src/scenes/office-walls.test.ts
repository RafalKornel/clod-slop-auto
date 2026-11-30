import { describe, expect, it } from 'vitest'
import { EMPTY_SWARM_BAG, Clod, Subagent, Troll, circleOverlapsRect } from '../core'
import type { GameAction, GameEvent, GameState, Vec2 } from '../core'
import { DEFAULT_GAME_TUNING, applyOfficeLevel } from '../game'
import { DEFAULT_PHYSICS_TUNING } from '../physics'
import { createOfficeScene } from './office-scene'
import { OFFICE_LEVELS } from './office-levels'
import { BOAT_SPOT } from './office-rooms'

const STEP = 1 / 60
/** How far a body may overlap a wall or solid, in world units. See `bodiesInWalls`. */
const SOLID_OVERLAP_TOLERANCE = 1
const SUBAGENTS_PER_CLOD = 5
const { clodRadius, subagentRadius } = DEFAULT_PHYSICS_TUNING

/** Small seeded generator so the run is repeatable. */
function seededRandom(seed: number): () => number {
  let value = seed
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296
    return value / 4294967296
  }
}

/** Where a body overlaps a wall (more than a rounding error) or leaves the floor, as messages. */
function bodiesInWalls(state: GameState): readonly string[] {
  const { office } = state
  const bad = (what: string, position: Vec2, radius: number): readonly string[] => {
    // Up to one unit of overlap is allowed: the push-out resolver can leave a sub-unit overlap in a
    // tight corner between a wall and a solid (see `SOLID_OVERLAP_TOLERANCE`).
    const reach = radius - SOLID_OVERLAP_TOLERANCE
    const inWall = office.wallRects().some((wall) => circleOverlapsRect(position, reach, wall))
    return inWall || !office.isClear(position, reach)
      ? [`${what} at ${JSON.stringify(position)}`]
      : []
  }
  return [
    ...bad('player', state.player.position, state.player.radius),
    // A troll off the boat is meant to be above the floor until it has walked straight ashore.
    ...state.enemies.flatMap((enemy) =>
      enemy.kind === 'troll' &&
      enemy.position.x === BOAT_SPOT.at.x &&
      office.isOverboard(enemy.position, enemy.radius)
        ? []
        : bad(enemy.id, enemy.position, enemy.radius),
    ),
    ...state.clods.flatMap((clod) => {
      const seat = office.seatOf(clod)
      return seat !== null && clod.isOffSeat ? bad(clod.id, clod.positionAt(seat), clodRadius) : []
    }),
    ...state.subagents.flatMap((subagent) => bad(subagent.id, subagent.position, subagentRadius)),
  ]
}

/** Every spamming enemy that has a wall between itself and the Clod it spams. */
function spamThroughWalls(state: GameState): readonly string[] {
  return state.enemies.flatMap((enemy) => {
    if (enemy.activity.kind !== 'spamming') return []
    const clod = state.clodById(enemy.activity.clodId)
    const at = clod === null ? null : state.office.positionOf(clod)
    return at !== null && state.office.wallBetween(enemy.position, at) ? [enemy.id] : []
  })
}

/** A Clod on every empty desk, each with a few subagents at its seat. */
function staffDesks(state: GameState): GameState {
  let next = state
  for (const desk of state.office.desks) {
    if (next.clods.some((clod) => clod.deskId === desk.id)) continue
    const clodId = `clod-${next.nextEntityNumber}` as const
    next = next.addClod(
      new Clod({
        id: clodId,
        deskId: desk.id,
        tier: 'max',
        motivation: 1,
        activity: { kind: 'working' },
        frenzy: { kind: 'calm' },
      }),
    )
    for (let index = 0; index < SUBAGENTS_PER_CLOD; index += 1) {
      next = next.addSubagent(
        new Subagent({
          id: `subagent-${next.nextEntityNumber}`,
          ownerId: clodId,
          model: 'haiku',
          position: desk.seat,
          target: desk.seat,
          remainingSeconds: 1000,
        }),
      )
    }
  }
  return next
}

describe('walls over a long run', () => {
  it('never leaves a body inside a wall or spamming through one, at any office level', () => {
    const scene = createOfficeScene()
    const random = seededRandom(23)
    let state = scene.initialState
    let heading = 0
    const problems: string[] = []
    const drained: GameEvent[] = []
    for (let level = 1; level <= OFFICE_LEVELS.length; level += 1) {
      const layout = OFFICE_LEVELS[level - 1]
      if (layout === undefined) throw new Error(`no level ${level}`)
      if (level > 1) {
        // The upgrade itself must not put anyone inside a wall.
        state = applyOfficeLevel(state, level, layout)
        problems.push(...bodiesInWalls(state).map((problem) => `upgrade to ${level}: ${problem}`))
      }
      state = staffDesks(state)
        .withTrollSchedule({ secondsUntilNext: 1, swarm: EMPTY_SWARM_BAG })
        .withDmcaSchedule({ secondsUntilNext: 5 })
      for (let step = 0; step < 60 * 40; step += 1) {
        if (step % 600 === 300) {
          // Every Clod runs out of motivation and flees; trolls retarget.
          state = state.withClods(state.clods.map((clod) => clod.withMotivation(0)))
        }
        if (step % 90 === 0) heading = random() * Math.PI * 2
        const actions: GameAction[] = [{ kind: 'move', direction: { x: Math.cos(heading), y: Math.sin(heading) } }]
        const [enemy] = state.enemies
        if (step % 20 === 0 && enemy !== undefined) {
          actions.push({ kind: 'whip', aim: { kind: 'point', target: enemy.position } })
        }
        const result = scene.step(state, { actions, stepSeconds: STEP, random })
        state = result.state
        drained.push(...result.events.filter((event) => event.kind === 'clod-drained'))
        problems.push(...bodiesInWalls(state).map((problem) => `level ${level} step ${step}: ${problem}`))
        problems.push(...spamThroughWalls(state).map((id) => `level ${level} step ${step}: ${id} spams through a wall`))
      }
    }
    expect(problems.slice(0, 10)).toEqual([])
    // Trolls did reach Clods in other rooms than the entrance's.
    expect(drained.length).toBeGreaterThan(0)
  }, 120_000)
})

describe('a troll chasing across the apartment', () => {
  it('walks from the concrete deck to the server room, down the stairs and through the house, then spams', () => {
    const scene = createOfficeScene()
    let state = scene.initialState
    for (let level = 2; level <= OFFICE_LEVELS.length; level += 1) {
      const layout = OFFICE_LEVELS[level - 1]
      if (layout === undefined) throw new Error(`no level ${level}`)
      state = applyOfficeLevel(state, level, layout)
    }
    const serverDesk = state.office.desks.at(-1)
    if (serverDesk === undefined) throw new Error('no server room desk')
    const body = DEFAULT_GAME_TUNING.enemies.troll[4]
    const huge = new Troll({
      id: 'enemy-99',
      variant: 'eta-guy',
      level: 4,
      position: { x: 300, y: 50 },
      radius: body.radius,
      health: body.maxHealth,
      maxHealth: body.maxHealth,      push: { kind: 'none' },
      activity: { kind: 'roaming', heading: 0, secondsUntilTurn: 10 },
    })
    state = state
      .withClods([
        new Clod({
          id: 'clod-1',
          deskId: serverDesk.id,
          tier: 'free',
          motivation: 1,
          activity: { kind: 'working' },
          frenzy: { kind: 'calm' },
        }),
      ])
      .withEnemies([huge])
      .withTrollSchedule({ secondsUntilNext: 1e9, swarm: EMPTY_SWARM_BAG })
      .withDmcaSchedule({ secondsUntilNext: 1e9 })
    const random = seededRandom(5)
    let seconds = 0
    for (; seconds < 120 && state.enemies[0]?.activity.kind !== 'spamming'; seconds += STEP) {
      // Keep the Clod at work (motivation drains), so the troll keeps chasing it.
      state = state.withClods(state.clods.map((clod) => clod.withMotivation(1)))
      state = scene.step(state, { actions: [], stepSeconds: STEP, random }).state
      expect(bodiesInWalls(state)).toEqual([])
    }
    const [troll] = state.enemies
    expect(troll?.activity).toMatchObject({ kind: 'spamming', clodId: 'clod-1' })
    expect(troll === undefined ? true : state.office.wallBetween(troll.position, serverDesk.seat)).toBe(false)
    // The walk round the railing and the walls is about 600 long, at 70 a second.
    expect(seconds).toBeLessThan(40)
  })
})
