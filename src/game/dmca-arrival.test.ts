import { describe, expect, it } from 'vitest'
import { Office } from '../core'
import { createDmcaArrivalRule } from './dmca-arrival'
import { makeDmcaAgent, makeInput, makeState } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const rule = createDmcaArrivalRule(DEFAULT_GAME_TUNING)
const walking = { kind: 'walking-to-tv', target: { x: 285, y: 40 } } as const

describe('DMCA arrival rule', () => {
  it('keeps walking while away from its spot', () => {
    const state = makeState({ enemies: [makeDmcaAgent({ position: { x: 200, y: 200 }, activity: walking })] })
    const result = rule(state, makeInput())
    expect(result.state.enemies[0]?.activity).toEqual(walking)
    expect(result.events).toEqual([])
  })

  it('stands at the TV on arrival and reports it once', () => {
    const state = makeState({ enemies: [makeDmcaAgent({ position: { x: 283, y: 41 }, activity: walking })] })
    const first = rule(state, makeInput())
    expect(first.state.enemies[0]?.activity).toEqual({ kind: 'at-tv' })
    expect(first.events).toEqual([
      { kind: 'enemy-arrived', enemyId: 'enemy-1', enemyKind: 'dmca-agent' },
    ])
    expect(rule(first.state, makeInput()).events).toEqual([])
  })

  it('walks again when the TV moves', () => {
    const state = makeState({ enemies: [makeDmcaAgent({ position: { x: 285, y: 40 } })] })
    const moved = state.withOffice(
      new Office({ ...state.office, tv: { bounds: { x: 100, y: 20, width: 40, height: 20 } } }),
    )
    const result = rule(moved, makeInput())
    expect(result.state.enemies[0]?.activity).toEqual({
      kind: 'walking-to-tv',
      target: { x: 155, y: 40 },
    })
  })
})
