import { describe, expect, it } from 'vitest'
import { PortProgress } from '../core'
import type { TierRates } from '../core'
import { deriveStatus } from './status-model'
import { makeState } from './test-state'

const RATES: TierRates = { free: 1, pro: 2, max: 4, ultra: 8, mythical: 16, agi: 32 }

describe('deriveStatus', () => {
  it('gives the tokens with their income, the phase, percent, progress rate and sub-stage', () => {
    expect(deriveStatus(makeState('tv', {}), RATES, 3, 8, 0.004)).toEqual({
      tokensCaption: 'Tokens:',
      tokensCount: '50',
      tokensRateLabel: '+8/s',
      phaseTitle: 'Phase: 1 - It boots',
      percentLabel: '30%',
      progressRateLabel: '+0.40%/s',
      subStageLabel: 'Black screen',
    })
  })

  it('numbers the phase by the stage order, not from the first stage', () => {
    const state = makeState('tv', {
      progress: new PortProgress({
        stage: 'it-renders',
        completion: 0.3,
        completedStages: ['it-boots', 'it-runs'],
      }),
    })
    expect(deriveStatus(state, RATES, 3, 8, 0.004).phaseTitle).toBe('Phase: 3 - It renders')
  })

  it('shows zero income and zero progress rate when nothing works or advances', () => {
    const view = deriveStatus(makeState('tv', {}), RATES, 3, 0, 0)
    expect(view.tokensRateLabel).toBe('0/s')
    expect(view.progressRateLabel).toBe('0%/s')
  })
})
