import { describe, expect, it } from 'vitest'
import { PortProgress } from '../core'
import { officeProgressRate } from './clod-progress-rate'
import { makeClod, makeState, makeSubagent } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const { perWorkingClodPerSecond: base, stageWork } = DEFAULT_GAME_TUNING.progress

describe('officeProgressRate', () => {
  it('adds up the Clods by tier, over the stage work', () => {
    const state = makeState({
      clods: [makeClod({ tier: 'pro' }), makeClod({ id: 'clod-2', deskId: 'desk-2' })],
      progress: new PortProgress({ stage: 'it-runs', completion: 0, completedStages: ['it-boots'] }),
    })
    expect(officeProgressRate(state, DEFAULT_GAME_TUNING)).toBeCloseTo((2.5 * base) / stageWork['it-runs'])
  })

  it('ignores subagents', () => {
    const state = makeState({ subagents: [makeSubagent()] })
    expect(officeProgressRate(state, DEFAULT_GAME_TUNING)).toBeCloseTo(base)
  })

  it('counts Clods whatever they are doing', () => {
    const state = makeState({
      clods: [
        makeClod({ activity: { kind: 'fleeing', position: { x: 100, y: 100 }, heading: 0, secondsUntilTurn: 0 } }),
        makeClod({ id: 'clod-2', deskId: 'desk-2', activity: { kind: 'rate-limited', remainingSeconds: 1, position: null } }),
      ],
    })
    expect(officeProgressRate(state, DEFAULT_GAME_TUNING)).toBeCloseTo(2 * base)
  })
})
