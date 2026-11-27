import { describe, expect, it } from 'vitest'
import { PortProgress } from '../core'
import type { GameEvent, GameState } from '../core'
import { createProgressRule } from './progress'
import {
  makeClod,
  makeDmcaAgent,
  makeInput,
  makeState,
  makeSubagent,
  TEST_OFFICE_LEVELS,
  withoutTickEvents,
} from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const rule = createProgressRule(DEFAULT_GAME_TUNING, TEST_OFFICE_LEVELS)
const perSecond = DEFAULT_GAME_TUNING.progress.perWorkingClodPerSecond

describe('progress rule', () => {
  it('advances with each working Clod', () => {
    const state = makeState({
      clods: [makeClod(), makeClod({ id: 'clod-2', deskId: 'desk-2' })],
    })
    const result = rule(state, makeInput({ stepSeconds: 1 }))
    expect(result.state.progress.completion).toBeCloseTo(2 * perSecond)
  })

  it('reports each working Clod\'s own share of the stage', () => {
    const state = makeState({
      clods: [makeClod({ tier: 'pro' }), makeClod({ id: 'clod-2', deskId: 'desk-2' })],
    })
    const { events } = rule(state, makeInput({ stepSeconds: 1 }))
    expect(events).toEqual([
      { kind: 'clod-progressed', clodId: 'clod-1', share: 1.5 * perSecond, critical: false },
      { kind: 'clod-progressed', clodId: 'clod-2', share: perSecond, critical: false },
    ])
  })

  it('adds nothing and freezes ticks while a DMCA agent is near the TV', () => {
    const state = makeState({
      clods: [makeClod({ progressTick: { seconds: 0.4, share: 0.001 } })],
      enemies: [makeDmcaAgent()],
    })
    const result = rule(state, makeInput({ stepSeconds: 1 }))
    expect(result.state).toBe(state)
    expect(result.events).toEqual([])
  })

  it('advances while every DMCA agent is far from the TV', () => {
    const state = makeState({ enemies: [makeDmcaAgent({ position: { x: 200, y: 290 } })] })
    const result = rule(state, makeInput({ stepSeconds: 1 }))
    expect(result.state.progress.completion).toBeCloseTo(perSecond)
  })

  it('does not advance for fleeing or rate-limited Clods', () => {
    const state = makeState({
      clods: [
        makeClod({ activity: { kind: 'fleeing', position: { x: 100, y: 100 }, heading: 0, secondsUntilTurn: 0 } }),
        makeClod({
          id: 'clod-2',
          deskId: 'desk-2',
          activity: { kind: 'rate-limited', remainingSeconds: 1, position: null },
        }),
      ],
    })
    expect(rule(state, makeInput({ stepSeconds: 1 })).state.progress.completion).toBe(0)
  })

  it('reports a milestone when it is crossed, once', () => {
    const state = makeState({ progress: new PortProgress({ stage: 'it-boots', completion: 0.249, completedStages: [] }) })
    const result = rule(state, makeInput({ stepSeconds: 1 }))
    expect(withoutTickEvents(result.events)).toEqual([
      { kind: 'milestone-reached', milestoneId: 'recompile-runtime' },
    ])
    expect(withoutTickEvents(rule(result.state, makeInput({ stepSeconds: 1 })).events)).toEqual([])
  })

  it('completes the stage at 1 and starts the next (see stages.test.ts)', () => {
    const state = makeState({ progress: new PortProgress({ stage: 'it-boots', completion: 0.999, completedStages: [] }) })
    const result = rule(state, makeInput({ stepSeconds: 1 }))
    expect(result.state.progress).toEqual({
      stage: 'it-runs',
      completion: 0,
      completedStages: ['it-boots'],
    })
    expect(withoutTickEvents(result.events).map((event) => event.kind)).toEqual([
      'milestone-reached',
      'stage-completed',
      'stage-started',
    ])
  })

  it('reports several milestones crossed in one step', () => {
    const state = makeState({ progress: new PortProgress({ stage: 'it-boots', completion: 0.2, completedStages: [] }) })
    const result = rule(state, makeInput({ stepSeconds: 100 }))
    expect(withoutTickEvents(result.events)).toEqual([
      { kind: 'milestone-reached', milestoneId: 'recompile-runtime' },
      { kind: 'milestone-reached', milestoneId: 'black-screen' },
    ])
  })

  describe('progress ticks', () => {
    const STEP = 1 / 60
    const TICK_STEPS = 30 // half a second at 1/60 s a step
    const multiplier = DEFAULT_GAME_TUNING.critical.progress.multiplier

    /** Runs `count` steps of `stepSeconds`, returning the final state and every event. */
    function runSteps(
      start: GameState,
      count: number,
      random: () => number,
      stepSeconds = STEP,
    ): { state: GameState; events: GameEvent[] } {
      let state = start
      const events: GameEvent[] = []
      for (let i = 0; i < count; i += 1) {
        const result = rule(state, makeInput({ stepSeconds, random }))
        state = result.state
        events.push(...result.events)
      }
      return { state, events }
    }

    const progressed = (events: readonly GameEvent[]) => events.filter((event) => event.kind === 'clod-progressed')

    /** The shares of the `clod-progressed` events, in order. */
    const shares = (events: readonly GameEvent[]): number[] =>
      progressed(events).map((event) => (event.kind === 'clod-progressed' ? event.share : NaN))

    it('reports a Clod once per half second of work, with the whole tick share', () => {
      const start = makeState({ clods: [makeClod()] })
      const before = runSteps(start, TICK_STEPS - 1, () => 0.5)
      expect(progressed(before.events)).toEqual([])
      const after = runSteps(before.state, 1, () => 0.5)
      expect(progressed(after.events)).toMatchObject([
        { kind: 'clod-progressed', clodId: 'clod-1', critical: false },
      ])
      expect(shares(after.events)[0]).toBeCloseTo(0.5 * perSecond)
    })

    it('still applies every step to the stage as it happens', () => {
      const result = runSteps(makeState({ clods: [makeClod()] }), 10, () => 0.5)
      expect(result.state.progress.completion).toBeCloseTo(10 * STEP * perSecond)
      expect(result.state.clods[0]?.progressTick.seconds).toBeCloseTo(10 * STEP)
    })

    it('ticks each Clod on its own tier, with the tick share of its tier', () => {
      const state = makeState({ clods: [makeClod({ tier: 'pro' })] })
      const { events } = runSteps(state, TICK_STEPS, () => 0.5)
      expect(progressed(events)).toMatchObject([{ clodId: 'clod-1', critical: false }])
      expect(shares(events)[0]).toBeCloseTo(1.5 * 0.5 * perSecond)
    })

    it('leaves a Clod that is not working with its tick unchanged', () => {
      const idle = makeClod({
        id: 'clod-2',
        deskId: 'desk-2',
        activity: { kind: 'fleeing', position: { x: 100, y: 100 }, heading: 0, secondsUntilTurn: 0 },
        progressTick: { seconds: 0.2, share: 0.001 },
      })
      const result = runSteps(makeState({ clods: [makeClod(), idle] }), 5, () => 0.5)
      expect(result.state.clods.find((clod) => clod.id === 'clod-2')?.progressTick).toEqual({ seconds: 0.2, share: 0.001 })
    })

    it('adds a critical tick bonus to the share and to the stage, and reports the total', () => {
      // 0.01 is below the progress chance of 0.05, so the tick is critical.
      const result = runSteps(makeState({ clods: [makeClod()] }), TICK_STEPS, () => 0.01)
      const share = 0.5 * perSecond * multiplier
      expect(progressed(result.events)).toMatchObject([{ clodId: 'clod-1', critical: true }])
      expect(shares(result.events)[0]).toBeCloseTo(share)
      expect(result.state.progress.completion).toBeCloseTo(share)
    })

    it('rolls the progress critical with the Clod tier: a higher tier is more likely to be critical', () => {
      // 0.06 is above the free chance (0.05) but below the ultra chance (0.05 * (1 + 0.25 * 3) = 0.0875).
      const free = runSteps(makeState({ clods: [makeClod({ tier: 'free' })] }), TICK_STEPS, () => 0.06)
      const ultra = runSteps(makeState({ clods: [makeClod({ tier: 'ultra' })] }), TICK_STEPS, () => 0.06)
      expect(progressed(free.events)).toMatchObject([{ critical: false }])
      expect(progressed(ultra.events)).toMatchObject([{ critical: true }])
    })

    it('rolls each tick on its own, with the bonus on each tick that is critical', () => {
      const result = runSteps(makeState({ clods: [makeClod()] }), 2 * TICK_STEPS, () => 0.01)
      expect(progressed(result.events)).toMatchObject([{ critical: true }, { critical: true }])
      expect(result.state.progress.completion).toBeCloseTo(2 * 0.5 * perSecond * multiplier)
    })

    it('counts a critical bonus towards a milestone it crosses', () => {
      // Just under the 25% milestone: the step's own share does not reach it, the bonus does.
      const start = makeState({
        clods: [makeClod({ progressTick: { seconds: 0.5 - STEP, share: 0 } })],
        progress: new PortProgress({ stage: 'it-boots', completion: 0.2499, completedStages: [] }),
      })
      const plain = rule(start, makeInput({ stepSeconds: STEP, random: () => 0.5 }))
      expect(withoutTickEvents(plain.events)).toEqual([])
      const critical = rule(start, makeInput({ stepSeconds: STEP, random: () => 0.01 }))
      expect(withoutTickEvents(critical.events)).toEqual([
        { kind: 'milestone-reached', milestoneId: 'recompile-runtime' },
      ])
    })

    it('completes a stage, resets every Clod\'s tick, and still reports the ticks it finished', () => {
      const working = makeClod({ progressTick: { seconds: 0.2, share: 0.0001 } })
      const idle = makeClod({
        id: 'clod-2',
        deskId: 'desk-2',
        activity: { kind: 'fleeing', position: { x: 100, y: 100 }, heading: 0, secondsUntilTurn: 0 },
        progressTick: { seconds: 0.2, share: 0.002 },
      })
      const start = makeState({
        clods: [working, idle],
        progress: new PortProgress({ stage: 'it-boots', completion: 0.999, completedStages: [] }),
      })
      // One second so the Clod's 0.2 s tick completes this step, and the stage with it.
      const result = rule(start, makeInput({ stepSeconds: 1, random: () => 0.5 }))
      expect(result.state.progress.stage).toBe('it-runs')
      expect(result.state.clods.map((clod) => clod.progressTick)).toEqual([
        { seconds: 0, share: 0 },
        { seconds: 0, share: 0 },
      ])
      expect(result.events.map((event) => event.kind)).toEqual([
        'clod-progressed',
        'milestone-reached',
        'stage-completed',
        'stage-started',
      ])
      expect(result.events[0]).toMatchObject({ kind: 'clod-progressed', clodId: 'clod-1', critical: false })
    })
  })

  it('advances faster for better tiers, adding up each working Clod', () => {
    const progressFor = (tier: 'free' | 'pro' | 'max' | 'ultra'): number =>
      rule(makeState({ clods: [makeClod({ tier })] }), makeInput({ stepSeconds: 1 })).state.progress
        .completion
    expect(progressFor('free')).toBeCloseTo(perSecond)
    expect(progressFor('pro')).toBeCloseTo(1.5 * perSecond)
    expect(progressFor('max')).toBeCloseTo(2.25 * perSecond)
    expect(progressFor('ultra')).toBeCloseTo(3.5 * perSecond)
    const mixed = makeState({
      clods: [makeClod({ tier: 'pro' }), makeClod({ id: 'clod-2', deskId: 'desk-2', tier: 'max' })],
    })
    expect(rule(mixed, makeInput({ stepSeconds: 1 })).state.progress.completion).toBeCloseTo(
      3.75 * perSecond,
    )
  })
})

describe('progress with subagents', () => {
  const subagents = [
    makeSubagent({ id: 'subagent-1', model: 'sonnet' }),
    makeSubagent({ id: 'subagent-2', model: 'opus' }),
  ]

  it('speeds the Clod up in proportion to the income its subagents add', () => {
    // Pro earns 2 per second and the subagents 4: three times the pro speed of 1.5.
    const clods = [makeClod({ tier: 'pro' }), makeClod({ id: 'clod-2', deskId: 'desk-2' })]
    const result = rule(makeState({ clods, subagents }), makeInput({ stepSeconds: 1 }))
    expect(result.events).toMatchObject([
      { clodId: 'clod-1', share: expect.closeTo(4.5 * perSecond, 9) },
      { clodId: 'clod-2', share: expect.closeTo(perSecond, 9) },
    ])
    expect(result.state.progress.completion).toBeCloseTo(5.5 * perSecond)
  })

  it('is not changed by frenzy', () => {
    const clods = [makeClod({ frenzy: { kind: 'frenzied', remainingSeconds: 6 } })]
    const result = rule(makeState({ clods, subagents }), makeInput({ stepSeconds: 1 }))
    expect(result.state.progress.completion).toBeCloseTo(5 * perSecond)
  })

  it('does not advance while the Clod is not working', () => {
    const clods = [makeClod({ activity: { kind: 'returning', position: { x: 0, y: 0 } } })]
    const result = rule(makeState({ clods, subagents }), makeInput({ stepSeconds: 1 }))
    expect(result.state.progress.completion).toBe(0)
  })
})
