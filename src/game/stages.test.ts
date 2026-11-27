import { describe, expect, it } from 'vitest'
import { Office, PortProgress, STAGE_ORDER } from '../core'
import type { GameState, GameStateData, StageId } from '../core'
import { advanceStage } from './progress'
import { makeInput, makeShop, makeState, TEST_OFFICE_LEVELS } from './testing'
import { createTokenProgressRule } from './token-progress'
import { DEFAULT_GAME_TUNING } from './tuning'

/** Advances the current stage by `gain`; by default more than a whole stage. */
const advance = (state: GameState, gain = 1) =>
  advanceStage(state, gain, DEFAULT_GAME_TUNING, TEST_OFFICE_LEVELS)

function at(stage: StageId, completion: number, overrides: Partial<GameStateData> = {}): GameState {
  return makeState({
    progress: new PortProgress({ stage, completion, completedStages: [] }),
    ...overrides,
  })
}

describe('stage transitions', () => {
  it('starts the next stage at once, emitting events in order', () => {
    const result = advance(at('it-boots', 0.999))
    expect(result.events).toEqual([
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
    for (let i = 0; i < 20 && !state.progress.isCurrentStageDone; i += 1) {
      const result = advance(state)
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
      const result = advance(state, 0.08)
      state = result.state
      for (const event of result.events) {
        if (event.kind === 'milestone-reached') milestones.push(event.milestoneId)
      }
    }
    // Stage 1 has 4 milestones; the 40 gains of 8% finish it and several more.
    expect(new Set(milestones).size).toBe(milestones.length)
    expect(milestones.length).toBeGreaterThanOrEqual(4)
  })

  it('wins after the last stage: stays at 1 and fires nothing more', () => {
    const last = at('modding', 0.9999, {
      progress: new PortProgress({
        stage: 'modding',
        completion: 0.9999,
        completedStages: ['it-boots', 'it-runs', 'it-renders', 'it-performs', 'native-pc'],
      }),
    })
    const result = advance(last)
    expect(result.events.map((event) => event.kind)).toEqual([
      'milestone-reached',
      'stage-completed',
    ])
    expect(result.state.progress.stage).toBe('modding')
    expect(result.state.progress.completion).toBe(1)
    expect(result.state.progress.completedStages).toEqual(STAGE_ORDER)
    const rule = createTokenProgressRule(DEFAULT_GAME_TUNING, TEST_OFFICE_LEVELS)
    expect(rule(result.state, makeInput({ stepSeconds: 100000 }))).toEqual({ state: result.state, events: [] })
  })
})

describe('stage progress values', () => {
  it('needs far more tokens for each stage', () => {
    const scales = STAGE_ORDER.map((stage) => DEFAULT_GAME_TUNING.progress.stages[stage].tokenScale)
    expect(scales).toEqual([3e3, 1e6, 3e7, 1e9, 3e10, 1e12])
  })

  it('takes 110 s for the first stage and 140 s for the others at the token scale', () => {
    const seconds = STAGE_ORDER.map((stage) => DEFAULT_GAME_TUNING.progress.stages[stage].seconds)
    expect(seconds).toEqual([110, 140, 140, 140, 140, 140])
  })
})

describe('whip upgrade unlock', () => {
  it('offers the first whip level when the first stage is finished', () => {
    const locked = at('it-boots', 0.9999, { shop: makeShop({ whipUpgrade: { kind: 'locked', stage: 'it-boots' } }) })
    expect(advance(locked).state.shop.whipUpgrade).toMatchObject({ kind: 'available', price: 150_000 })
  })
})

describe('office upgrade unlock', () => {
  it('unlocks the next level and offers it, capped at the last level', () => {
    const first = advance(at('it-boots', 0.9999)).state
    expect(first.shop.unlockedOfficeLevel).toBe(2)
    expect(first.shop.officeUpgrade).toEqual({ kind: 'available', price: 1_500 })
    const second = advance(first.withProgress(first.progress.withCompletion(0.9999))).state
    expect(second.shop.unlockedOfficeLevel).toBe(3)
    // Only three test levels, so stage 3 cannot unlock more.
    const third = advance(second.withProgress(second.progress.withCompletion(0.9999))).state
    expect(third.shop.unlockedOfficeLevel).toBe(3)
    // The office is still level 1, so the offer is the level 2 price.
    expect(third.shop.officeUpgrade).toEqual({ kind: 'available', price: 1_500 })
  })

  it('stays locked when the unlocked level is already built, and shows max level', () => {
    const built = at('it-boots', 0.9999, {
      office: new Office({ ...makeState().office, level: 2 }),
      shop: makeShop({ unlockedOfficeLevel: 2 }),
    })
    expect(advance(built).state.shop.officeUpgrade).toEqual({ kind: 'locked' })
    const max = at('it-runs', 0.9999, {
      office: new Office({ ...makeState().office, level: 3 }),
      shop: makeShop({ unlockedOfficeLevel: 3 }),
    })
    expect(advance(max).state.shop.officeUpgrade).toEqual({ kind: 'max-level' })
  })
})
