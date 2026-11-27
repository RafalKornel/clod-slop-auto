import { describe, expect, it } from 'vitest'
import { Office } from '../core'
import { globalMultiplier } from './income-multiplier'
import { makePlayer, makeState } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const { income } = DEFAULT_GAME_TUNING

function at(whipLevel: number, officeLevel: number) {
  const base = makeState({ player: makePlayer({ whipLevel }) })
  return base.withOffice(new Office({ ...base.office, level: officeLevel }))
}

describe('globalMultiplier', () => {
  it('is 1 at the start', () => {
    expect(globalMultiplier(at(0, 1), income)).toBe(1)
  })

  it('multiplies the whip level by the office level', () => {
    expect(globalMultiplier(at(2, 3), income)).toBe(9 * 80)
    expect(globalMultiplier(at(4, 6), income)).toBe(81 * 36000)
  })

  it('keeps the last values above the lists', () => {
    expect(globalMultiplier(at(9, 9), income)).toBe(81 * 36000)
  })
})
