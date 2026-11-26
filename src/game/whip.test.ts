import { describe, expect, it } from 'vitest'
import { makeClod, makeInput, makeState } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'
import { createWhipRule, tokensForWhip, whipTarget } from './whip'

const rule = createWhipRule(DEFAULT_GAME_TUNING)
const whipInput = makeInput({
  actions: [{ kind: 'whip', aim: { kind: 'facing' } }],
})

describe('whipTarget', () => {
  it('extends along the facing by the range', () => {
    expect(whipTarget(makeState(), { kind: 'facing' }, 56)).toEqual({ x: 100, y: 84 })
  })

  it('limits a point aim to the range', () => {
    const target = whipTarget(makeState(), { kind: 'point', target: { x: 100, y: -500 } }, 56)
    expect(target.x).toBeCloseTo(100)
    expect(target.y).toBeCloseTo(84)
  })

  it('keeps a near point aim as it is', () => {
    const target = whipTarget(makeState(), { kind: 'point', target: { x: 110, y: 140 } }, 56)
    expect(target.x).toBeCloseTo(110)
    expect(target.y).toBeCloseTo(140)
  })
})

describe('tokensForWhip', () => {
  it('pays more the lower the motivation', () => {
    expect(tokensForWhip(0, 10)).toBe(10)
    expect(tokensForWhip(0.5, 10)).toBe(5)
    expect(tokensForWhip(0.69, 10)).toBe(3)
  })
})

describe('whip rule', () => {
  it('restores a low-motivation Clod, pays tokens and reports it', () => {
    const state = makeState({ clods: [makeClod({ motivation: 0.2 })] })
    const result = rule(state, whipInput)
    expect(result.state.clods[0]?.motivation).toBe(1)
    expect(result.state.tokens).toBe(8)
    expect(result.events).toEqual([
      { kind: 'whip-cracked', target: { x: 100, y: 84 } },
      { kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 8 },
    ])
  })

  it('puts a slacking Clod back to work', () => {
    const state = makeState({
      clods: [makeClod({ motivation: 0, activity: { kind: 'slacking' } })],
    })
    const result = rule(state, whipInput)
    expect(result.state.clods[0]?.activity).toEqual({ kind: 'working' })
    expect(result.state.tokens).toBe(10)
  })

  it('does nothing to a Clod in the middle band', () => {
    const state = makeState({ clods: [makeClod({ motivation: 0.8 })] })
    const result = rule(state, whipInput)
    expect(result.state.clods[0]).toEqual(state.clods[0])
    expect(result.state.tokens).toBe(0)
  })

  it('rate-limits an over-whipped Clod', () => {
    const result = rule(makeState(), whipInput)
    expect(result.state.clods[0]?.activity).toEqual({
      kind: 'rate-limited',
      remainingSeconds: 3,
    })
    expect(result.state.tokens).toBe(0)
    expect(result.events).toContainEqual({ kind: 'clod-rate-limited', clodId: 'clod-1' })
  })

  it('ignores a rate-limited Clod', () => {
    const clod = makeClod({
      motivation: 0.1,
      activity: { kind: 'rate-limited', remainingSeconds: 1 },
    })
    const result = rule(makeState({ clods: [clod] }), whipInput)
    expect(result.state.clods[0]).toEqual(clod)
  })

  it('cracks in the air when nothing is in reach', () => {
    const state = makeState({
      player: { ...makeState().player, position: { x: 300, y: 250 } },
      clods: [makeClod({ motivation: 0.1 })],
    })
    const result = rule(state, whipInput)
    expect(result.state.tokens).toBe(0)
    expect(result.events).toHaveLength(1)
    expect(result.state.player.whip.kind).toBe('swinging')
  })

  it('hits the Clod nearest the target', () => {
    const state = makeState({
      clods: [
        makeClod({ id: 'clod-1', deskId: 'desk-1', motivation: 0.1 }),
        makeClod({ id: 'clod-2', deskId: 'desk-2', motivation: 0.1 }),
      ],
      player: { ...makeState().player, position: { x: 200, y: 140 } },
    })
    const result = rule(state, whipInput)
    expect(result.state.clods[0]?.motivation).toBe(0.1)
    expect(result.state.clods[1]?.motivation).toBe(1)
  })

  it('cannot whip again while swinging, then becomes ready', () => {
    const state = makeState({ clods: [makeClod({ motivation: 0.2 })] })
    const swung = rule(state, whipInput).state
    const during = rule(swung, whipInput)
    expect(during.events).toEqual([])
    expect(during.state.tokens).toBe(swung.tokens)
    const done = rule(swung, makeInput({ stepSeconds: 1 }))
    expect(done.state.player.whip).toEqual({ kind: 'ready' })
  })

  it('does nothing without a whip action', () => {
    const state = makeState()
    expect(rule(state, makeInput())).toEqual({ state, events: [] })
  })
})
