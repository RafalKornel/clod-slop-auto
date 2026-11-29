import { describe, expect, it } from 'vitest'
import { makePlayer, makeState } from '../testing'
import { DEFAULT_GAME_TUNING } from '../tuning'
import { triggerFor } from './triggers'
import type { TriggerContext } from './triggers'

const NO_WAITS = { dmcaReadySeconds: 0, fleeSeconds: 0, returnSeconds: 0, pauseSeconds: 0 }

function contextAt(whipLevel: number): TriggerContext {
  const state = makeState({ player: makePlayer({ whipLevel }) })
  return { state, before: state, events: [], seen: [], waits: NO_WAITS, tuning: DEFAULT_GAME_TUNING }
}

describe('auto attack lesson', () => {
  const { unlockLevel } = DEFAULT_GAME_TUNING.whip.auto

  it('waits until the whip has the auto attack', () => {
    expect(triggerFor('auto-attack', contextAt(unlockLevel - 1))).toEqual({ kind: 'wait' })
  })

  it('starts at the level that unlocks the auto attack', () => {
    expect(triggerFor('auto-attack', contextAt(unlockLevel))).toEqual({
      kind: 'start',
      subject: { kind: 'none' },
    })
  })
})
