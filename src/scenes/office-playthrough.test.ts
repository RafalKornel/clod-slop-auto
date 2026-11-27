import { describe, expect, it } from 'vitest'
import { GameState, Player } from '../core'
import type { Desk, GameAction, GameEvent, Vec2 } from '../core'
import { createOfficeScene } from './office-scene'

const STEP = 1 / 60
const WHIP_EVERY_STEPS = 24

/** Small seeded generator so the run is repeatable. */
function seededRandom(seed: number): () => number {
  let value = seed
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296
    return value / 4294967296
  }
}

type Run = {
  readonly state: () => GameState
  readonly events: () => readonly GameEvent[]
  readonly step: (actions: readonly GameAction[]) => void
  readonly teleport: (position: Vec2) => void
  readonly patch: (change: (state: GameState) => GameState) => void
  readonly elapsed: () => number
}

function startRun(): Run {
  const scene = createOfficeScene()
  const random = seededRandom(7)
  let state = scene.initialState
  let steps = 0
  const events: GameEvent[] = []

  function checkInvariants(): void {
    expect(state.tokens).toBeGreaterThanOrEqual(0)
    expect(Number.isInteger(state.tokens)).toBe(true)
    const ids = [
      ...state.clods.map((clod) => clod.id),
      ...state.enemies.map((troll) => troll.id),
      ...state.office.desks.map((desk) => desk.id),
      ...state.office.deskSpots.map((spot) => spot.id),
    ]
    expect(new Set(ids).size).toBe(ids.length)
    const { bounds } = state.office
    const inside = (point: Vec2): boolean =>
      point.x >= bounds.x &&
      point.x <= bounds.x + bounds.width &&
      point.y >= bounds.y &&
      point.y <= bounds.y + bounds.height
    expect(inside(state.player.position)).toBe(true)
    for (const troll of state.enemies) expect(inside(troll.position)).toBe(true)
    for (const clod of state.clods) {
      expect(state.office.desks.some((desk) => desk.id === clod.deskId)).toBe(true)
      expect(clod.motivation).toBeGreaterThanOrEqual(0)
      expect(clod.motivation).toBeLessThanOrEqual(1)
    }
    expect(state.progress.completion).toBeGreaterThanOrEqual(0)
    expect(state.progress.completion).toBeLessThanOrEqual(1)
  }

  return {
    state: () => state,
    events: () => events,
    elapsed: () => steps * STEP,
    step(actions) {
      const result = scene.step(state, { actions, stepSeconds: STEP, random })
      state = result.state
      events.push(...result.events)
      steps += 1
      checkInvariants()
    },
    teleport(position) {
      state = state.withPlayer(new Player({ ...state.player, position }))
    },
    patch(change) {
      state = change(state)
    },
  }
}

function below(desk: { readonly bounds: Desk['bounds']; readonly seat: Vec2 }): Vec2 {
  return { x: desk.seat.x, y: desk.bounds.y + desk.bounds.height + 18 }
}

function firstDesk(run: Run): Desk {
  const [desk] = run.state().office.desks
  if (desk === undefined) throw new Error('no desk')
  return desk
}

function whipAt(target: Vec2): GameAction {
  return { kind: 'whip', aim: { kind: 'point', target } }
}

/** Stands below the desk and whips its Clod until the tokens are enough. */
function earn(run: Run, desk: Desk, tokens: number): void {
  run.teleport(below(desk))
  for (let i = 0; run.state().tokens < tokens; i++) {
    if (i > 60 * 600) throw new Error('could not earn tokens')
    run.step(i % WHIP_EVERY_STEPS === 0 ? [whipAt(desk.seat)] : [])
  }
}

/** Walks up to any troll and whips it until none is left. */
function defeatTrolls(run: Run): void {
  for (let guard = 0; run.state().enemies.length > 0; guard++) {
    if (guard > 60 * 60) throw new Error('enemies were not defeated')
    const [troll] = run.state().enemies
    if (troll === undefined) return
    run.teleport({ x: troll.position.x - 20, y: troll.position.y })
    run.step(guard % WHIP_EVERY_STEPS === 0 ? [whipAt(troll.position)] : [])
  }
}

describe('scripted office playthrough', () => {
  it('buys, upgrades, beats a troll, finishes stage 1 and upgrades the office', () => {
    const run = startRun()
    const desk1 = firstDesk(run)

    earn(run, desk1, 20)
    const emptyDesk = run.state().office.desks[1]
    if (emptyDesk === undefined) throw new Error('no second desk')
    run.teleport(below(emptyDesk))
    run.step([{ kind: 'buy-clod', deskId: emptyDesk.id }])
    expect(run.state().clods).toHaveLength(2)

    earn(run, desk1, 30)
    const spot = run.state().office.deskSpots[0]
    if (spot === undefined) throw new Error('no spot')
    // The first spot opens at the first milestone.
    run.patch((state) =>
      state.withProgress(
        state.progress.withCompletion(Math.max(0.25, state.progress.completion)),
      ),
    )
    run.teleport(below(spot))
    run.step([{ kind: 'buy-desk', spotId: spot.id }])
    expect(run.state().office.desks).toHaveLength(3)

    earn(run, desk1, 40)

    // Idle until a troll shows up, then beat it.
    for (let i = 0; run.state().enemies.length === 0; i++) {
      if (i > 60 * 120) throw new Error('no troll arrived')
      run.step([])
    }
    defeatTrolls(run)
    expect(run.events().some((event) => event.kind === 'enemy-defeated')).toBe(true)

    // A few more minutes of whipping, handling enemies as they come. Runs until 150 s, as
    // faster steady income reaches the token targets sooner.
    for (let i = 0; run.elapsed() <= 150; i++) {
      if (i > 60 * 300) throw new Error('whipping did not reach 150 s')
      if (run.state().enemies.length > 0) defeatTrolls(run)
      run.teleport(below(desk1))
      run.step(i % WHIP_EVERY_STEPS === 0 ? [whipAt(desk1.seat)] : [])
    }
    expect(run.elapsed()).toBeGreaterThan(150)

    // Stage 1 is nearly done: let the simulation finish it. Fleeing Clods that ran
    // out of whip reach are set back to work, as a whip hit would do.
    run.patch((state) =>
      state.withProgress(state.progress.withCompletion(0.999)).withClods(
        state.clods.map((clod) =>
          clod.activity.kind === 'fleeing'
            ? clod.withMotivation(1).backToWork()
            : clod.withMotivation(1),
        ),
      ),
    )
    for (let i = 0; run.state().progress.completedStages.length === 0; i++) {
      if (i > 60 * 60) throw new Error('stage 1 did not complete')
      run.step([])
    }
    const kinds = run.events().map((event) => event.kind)
    expect(kinds).toContain('stage-completed')
    expect(kinds).toContain('stage-started')
    expect(run.state().shop.officeUpgrade.kind).toBe('available')

    // Stage 2 has started, so Pro is unlocked for the Clod.
    run.patch((state) => new GameState({ ...state, tokens: 1000 }))
    run.teleport(below(desk1))
    run.step([{ kind: 'upgrade-clod', clodId: 'clod-1' }])
    expect(run.state().clods[0]?.tier).toBe('pro')

    const maestro = run.state().office.maestroDesk
    run.teleport({
      x: maestro.bounds.x + maestro.bounds.width / 2,
      y: maestro.bounds.y + maestro.bounds.height + 18,
    })
    const widthBefore = run.state().office.bounds.width
    run.step([{ kind: 'upgrade-office' }])
    expect(run.state().office.level).toBe(2)
    expect(run.state().office.bounds.width).toBeGreaterThan(widthBefore)
    expect(run.events().map((event) => event.kind)).toContain('office-upgraded')
    for (let i = 0; i < 600; i++) run.step([])
  }, 30_000)
})
