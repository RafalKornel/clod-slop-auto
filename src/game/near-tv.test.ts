import { describe, expect, it } from 'vitest'
import { isAnyAgentNearTv, isNearTv } from './near-tv'
import { makeDmcaAgent, makeState } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const tv = { x: 300, y: 20, width: 40, height: 20 }

describe('isNearTv', () => {
  it('measures from the nearest point of the TV, inclusive', () => {
    expect(isNearTv({ x: 252, y: 30 }, tv, 48)).toBe(true)
    expect(isNearTv({ x: 251.9, y: 30 }, tv, 48)).toBe(false)
    expect(isNearTv({ x: 320, y: 88 }, tv, 48)).toBe(true)
    expect(isNearTv({ x: 320, y: 30 }, tv, 0)).toBe(true)
  })
})

describe('isAnyAgentNearTv', () => {
  it('is true only with a DMCA agent within the radius', () => {
    const near = makeDmcaAgent({ position: { x: 285, y: 40 } })
    const far = makeDmcaAgent({ id: 'enemy-9', position: { x: 200, y: 290 } })
    expect(isAnyAgentNearTv(makeState(), DEFAULT_GAME_TUNING)).toBe(false)
    expect(isAnyAgentNearTv(makeState({ enemies: [far] }), DEFAULT_GAME_TUNING)).toBe(false)
    expect(isAnyAgentNearTv(makeState({ enemies: [far, near] }), DEFAULT_GAME_TUNING)).toBe(true)
  })
})
