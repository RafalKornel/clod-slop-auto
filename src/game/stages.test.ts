import { describe, expect, it } from 'vitest'
import { Office, PortProgress, STAGE_ORDER } from '../core'
import type { GameState, GameStateData, StageId } from '../core'
import { createProgressRule } from './progress'
import { makeInput, makeShop, makeState, TEST_OFFICE_LEVELS, withoutProgressEvents } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const rule = createProgressRule(DEFAULT_GAME_TUNING, TEST_OFFICE_LEVELS)
const perSecond = DEFAULT_GAME_TUNING.progress.perWorkingClodPerSecond
const big = makeInput({ stepSeconds: 100000 })

function at(stage: StageId, completion: number, overrides: Partial<GameStateData> = {}): GameState {
  return makeState({
    progress: new PortProgress({ stage, completion, completedStages: [] }),
    ...overrides,
  })
}

describe('stage transitions', () => {
  it('starts the next stage at once, emitting events in order', () => {
    const result = rule(at('it-boots', 0.999), big)
    expect(withoutProgressEvents(result.events)).toEqual([
      { kind: 'milestone-reached', milestoneId: 'boot-menu' },
      { kind: 'stage-completed', stage: 'it-boots' },
      { kind: 'stage-started', stage: 'it-runs' },
    ])
    expect(result.state.progress).toEqual({
      stage: 'it-runs',
      completion: 0,
      completedStages: ['it-boots'],
    })
  })

  it('emits stage-completed exactly once per stage across many steps', () => {
    let state = at('it-boots', 0.99)
    const completed: StageId[] = []
    for (let i = 0; i < 20; i += 1) {
      const result = rule(state, makeInput({ stepSeconds: 1000 }))
      state = result.state
      for (const event of result.events) {
        if (event.kind === 'stage-completed') completed.push(event.stage)
      }
    }
    expect(completed).toEqual(STAGE_ORDER)
    expect(state.progress.completedStages).toEqual(STAGE_ORDER)
  })

  it('fires each milestone once per stage', () => {
    let state = at('it-boots', 0)
    const milestones: string[] = []
    for (let i = 0; i < 40; i += 1) {
      const result = rule(state, makeInput({ stepSeconds: 20 }))
      state = result.state
      for (const event of result.events) {
        if (event.kind === 'milestone-reached') milestones.push(event.milestoneId)
      }
    }
    // Stage 1 has 4 milestones; the 40 steps of 20 s finish it and start stage 2.
    expect(new Set(milestones).size).toBe(milestones.length)
    expect(milestones.length).toBeGreaterThanOrEqual(4)
  })

  it('wins after the last stage: stays at 1 and fires nothing more', () => {
    const last = at('master-race', 0.9999, {
      progress: new PortProgress({
        stage: 'master-race',
        completion: 0.9999,
        completedStages: ['it-boots', 'it-runs', 'it-renders', 'it-performs'],
      }),
    })
    const result = rule(last, big)
    expect(withoutProgressEvents(result.events).map((event) => event.kind)).toEqual([
      'milestone-reached',
      'stage-completed',
    ])
    expect(result.state.progress.stage).toBe('master-race')
    expect(result.state.progress.completion).toBe(1)
    expect(result.state.progress.completedStages).toEqual(STAGE_ORDER)
    expect(rule(result.state, big)).toEqual({ state: result.state, events: [] })
  })
})

describe('stage work', () => {
  it('needs exponentially more work per stage', () => {
    const gain = (stage: StageId): number =>
      rule(at(stage, 0), makeInput({ stepSeconds: 1 })).state.progress.completion
    expect(gain('it-boots')).toBeCloseTo(perSecond)
    expect(gain('it-runs')).toBeCloseTo(perSecond / 2.5)
    expect(gain('master-race')).toBeCloseTo(perSecond / 40)
    const work = STAGE_ORDER.map((stage) => DEFAULT_GAME_TUNING.progress.stageWork[stage])
    for (let i = 1; i < work.length; i += 1) {
      expect(work[i] ?? 0).toBeGreaterThanOrEqual(2 * (work[i - 1] ?? Infinity))
    }
  })

  it('takes one Free Clod about 250 s for stage 1', () => {
    let state = at('it-boots', 0)
    let seconds = 0
    while (state.progress.completedStages.length === 0 && seconds < 1000) {
      state = rule(state, makeInput({ stepSeconds: 1 })).state
      seconds += 1
    }
    expect(seconds).toBe(250)
  })
})

describe('office upgrade unlock', () => {
  it('unlocks the next level and offers it, capped at the last level', () => {
    const first = rule(at('it-boots', 0.9999), big).state
    expect(first.shop.unlockedOfficeLevel).toBe(2)
    expect(first.shop.officeUpgrade).toEqual({ kind: 'available', price: 150 })
    const second = rule(first.withProgress(first.progress.withCompletion(0.9999)), big).state
    expect(second.shop.unlockedOfficeLevel).toBe(3)
    // Only three test levels, so stage 3 cannot unlock more.
    const third = rule(second.withProgress(second.progress.withCompletion(0.9999)), big).state
    expect(third.shop.unlockedOfficeLevel).toBe(3)
    // The office is still level 1, so the offer is the level 2 price.
    expect(third.shop.officeUpgrade).toEqual({ kind: 'available', price: 150 })
  })

  it('stays locked when the unlocked level is already built, and shows max level', () => {
    const built = at('it-boots', 0.9999, {
      office: new Office({ ...makeState().office, level: 2 }),
      shop: makeShop({ unlockedOfficeLevel: 2 }),
    })
    expect(rule(built, big).state.shop.officeUpgrade).toEqual({ kind: 'locked' })
    const max = at('it-runs', 0.9999, {
      office: new Office({ ...makeState().office, level: 3 }),
      shop: makeShop({ unlockedOfficeLevel: 3 }),
    })
    expect(rule(max, big).state.shop.officeUpgrade).toEqual({ kind: 'max-level' })
  })
})
