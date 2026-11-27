import { describe, expect, it } from 'vitest'
import { PortProgress } from '../core'
import { performDebug } from './debug'
import { TEST_OFFICE_LEVELS, makePlayer, makeState } from './testing'
import { DEFAULT_GAME_TUNING as tuning } from './tuning'

const run = (state: ReturnType<typeof makeState>, command: Parameters<typeof performDebug>[1]) =>
  performDebug(state, command, tuning, TEST_OFFICE_LEVELS)

describe('performDebug', () => {
  it('adds tokens', () => {
    expect(run(makeState({ tokens: 5 }), { kind: 'add-tokens', amount: 100 }).state.tokens).toBe(105)
  })

  it('adds progress and reports the milestones crossed', () => {
    const result = run(makeState(), { kind: 'add-progress', share: 0.3 })
    expect(result.state.progress.completion).toBeCloseTo(0.3)
    expect(result.events).toEqual([{ kind: 'milestone-reached', milestoneId: 'recompile-runtime' }])
  })

  it('completes the stage and unlocks the next office level', () => {
    const progress = new PortProgress({ stage: 'it-boots', completion: 0.9, completedStages: [] })
    const { state } = run(makeState({ progress }), { kind: 'add-progress', share: 0.2 })
    expect(state.progress.stage).toBe('it-runs')
    expect(state.progress.completion).toBe(0)
    expect(state.shop.officeUpgrade.kind).toBe('available')
  })

  it('adds nothing once the last stage is done', () => {
    const progress = new PortProgress({
      stage: 'modding',
      completion: 1,
      completedStages: ['modding'],
    })
    const state = makeState({ progress })
    expect(run(state, { kind: 'add-progress', share: 0.2 })).toEqual({ state, events: [] })
  })

  it('jumps to a stage, finishing the earlier ones and resetting the tick', () => {
    const officeTick = { seconds: 0.4, share: 0.1 }
    const result = run(makeState({ officeTick }), { kind: 'jump-to-stage', stage: 'it-renders' })
    expect(result.state.progress.completedStages).toEqual(['it-boots', 'it-runs'])
    expect(result.state.progress.completion).toBe(0)
    expect(result.state.officeTick).toEqual({ seconds: 0, share: 0 })
    expect(result.state.shop.unlockedOfficeLevel).toBe(3)
    expect(result.events).toEqual([{ kind: 'stage-started', stage: 'it-renders' }])
  })

  it('jumps back to an earlier stage and locks the office upgrade again', () => {
    const ahead = run(makeState(), { kind: 'jump-to-stage', stage: 'it-renders' }).state
    const { state } = run(ahead, { kind: 'jump-to-stage', stage: 'it-boots' })
    expect(state.progress.completedStages).toEqual([])
    expect(state.shop.officeUpgrade).toEqual({ kind: 'locked' })
  })

  it('upgrades the office for free while locked and out of range, up to the last level', () => {
    let state = makeState()
    state = run(state, { kind: 'upgrade-office' }).state
    state = run(state, { kind: 'upgrade-office' }).state
    expect(state.office.level).toBe(3)
    expect(state.tokens).toBe(0)
    expect(run(state, { kind: 'upgrade-office' }).events).toEqual([
      { kind: 'purchase-rejected', reason: 'office-max-level' },
    ])
  })

  it('switches recursive subagents on and off', () => {
    const on = run(makeState(), { kind: 'toggle-recursive-subagents' })
    expect(on.state.recursiveSubagents).toBe(true)
    expect(on.events).toEqual([])
    expect(run(on.state, { kind: 'toggle-recursive-subagents' }).state.recursiveSubagents).toBe(false)
  })

  it('upgrades the whip for free, up to the highest level', () => {
    const result = run(makeState(), { kind: 'upgrade-whip' })
    expect(result.state.player.whipLevel).toBe(1)
    expect(result.state.tokens).toBe(0)
    const maxed = makeState({ player: makePlayer({ whipLevel: tuning.whip.upgrade.maxLevel }) })
    expect(run(maxed, { kind: 'upgrade-whip' }).events).toEqual([
      { kind: 'purchase-rejected', reason: 'whip-max-level' },
    ])
  })

  it('sets the whip level down and up, clamped, refreshing the offer and dropping a charge', () => {
    const charging = makePlayer({
      whipLevel: 3,
      whip: { kind: 'charging', seconds: 0.2, level: 'none', walkMultiplier: 0.6 },
    })
    const down = run(makeState({ player: charging }), { kind: 'set-whip-level', level: 1 })
    expect(down.state.player.whipLevel).toBe(1)
    expect(down.state.player.whip).toEqual({ kind: 'ready' })
    // No stage is finished, so the offer is locked again; the debug menu itself is not gated.
    expect(down.state.shop.whipUpgrade).toEqual({ kind: 'locked', stage: 'it-runs' })
    expect(down.events).toEqual([])
    const up = run(down.state, { kind: 'set-whip-level', level: 99 })
    expect(up.state.player.whipLevel).toBe(tuning.whip.upgrade.maxLevel)
    expect(up.state.shop.whipUpgrade).toEqual({ kind: 'max-level' })
    expect(up.events).toEqual([{ kind: 'whip-upgraded', level: tuning.whip.upgrade.maxLevel }])
  })

  it('sets the whip lab switches', () => {
    const lab = { look: 'sweep', hitStop: false, shake: false } as const
    const result = run(makeState(), { kind: 'set-whip-lab', lab })
    expect(result.state.whipLab).toEqual(lab)
    expect(result.events).toEqual([])
  })
})
