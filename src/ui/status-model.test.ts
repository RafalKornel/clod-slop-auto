import { describe, expect, it } from 'vitest'
import type { TierRates } from '../core'
import { deriveStatus } from './status-model'
import { makeState } from './test-state'

const RATES: TierRates = { free: 1, pro: 2, max: 4, ultra: 8, mythical: 16, agi: 32 }

describe('deriveStatus', () => {
  it('gathers tokens, income, stage, percent and sub-stage', () => {
    expect(deriveStatus(makeState('tv', {}), RATES, 3, 8)).toEqual({
      tokensLabel: '50',
      rateLabel: '+8/s',
      stageName: 'It boots',
      percentLabel: '30%',
      subStageLabel: 'Black screen',
    })
  })
})
