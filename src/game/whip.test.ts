import { describe, expect, it } from 'vitest'
import type { GameState, StepInput, StepResult, Troll } from '../core'
import { makeClod, makeInput, makeState } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'
import { aimAngle, createWhipRule } from './whip'

const rule = createWhipRule(DEFAULT_GAME_TUNING)
const { whip: tuning } = DEFAULT_GAME_TUNING
const whipInput = makeInput({
  actions: [{ kind: 'whip', aim: { kind: 'facing' } }],
})

/** Cracks the whip, then lets the swing run to its end. Events from both steps. */
function swingOut(state: GameState, crackInput: StepInput = whipInput): StepResult {
  const cracked = rule(state, crackInput)
  const done = rule(cracked.state, makeInput({ stepSeconds: tuning.swingSeconds }))
  return { state: done.state, events: [...cracked.events, ...done.events] }
}

// Default state: player at (100, 140) facing up; desk-1 seat (100, 100), desk-2 seat (200, 100).
function makeTroll(id: Troll['id'], x: number, y: number, health = 3): Troll {
  return {
    id,
    variant: 'eta-guy',
    position: { x, y },
    radius: 10,
    health,
    maxHealth: 3,
    activity: { kind: 'spamming', clodId: 'clod-1' },
  }
}

function playerAt(x: number, y: number) {
  return { ...makeState().player, position: { x, y } }
}

describe('aimAngle', () => {
  it('follows the facing', () => {
    expect(aimAngle(makeState(), { kind: 'facing' })).toBeCloseTo(-Math.PI / 2)
  })

  it('points at a target point', () => {
    expect(aimAngle(makeState(), { kind: 'point', target: { x: 200, y: 140 } })).toBeCloseTo(0)
    expect(aimAngle(makeState(), { kind: 'point', target: { x: 100, y: 200 } })).toBeCloseTo(Math.PI / 2)
  })

  it('falls back to the facing for a point on the player', () => {
    expect(aimAngle(makeState(), { kind: 'point', target: { x: 100, y: 140 } })).toBeCloseTo(-Math.PI / 2)
  })
})

describe('sweep', () => {
  it('starts a swing with the aim, arc and range and reports the crack', () => {
    const result = rule(makeState({ clods: [] }), whipInput)
    expect(result.state.player.whip).toEqual({
      kind: 'swinging',
      aimAngle: -Math.PI / 2,
      arcWidth: tuning.arcWidth,
      range: tuning.range,
      progress: 0,
    })
    expect(result.events).toEqual([{ kind: 'whip-cracked', aimAngle: -Math.PI / 2 }])
  })

  it('hits a Clod in the arc and refills only part of its motivation', () => {
    const state = makeState({ clods: [makeClod({ motivation: 0.2 })] })
    const result = swingOut(state)
    expect(result.state.clods[0]?.motivation).toBeCloseTo(0.4)
    expect(result.state.tokens).toBe(8)
    expect(result.events).toEqual([
      { kind: 'whip-cracked', aimAngle: -Math.PI / 2 },
      { kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 8 },
    ])
  })

  it('reaches a Clod exactly at the range and misses one just beyond', () => {
    const at = makeState({
      clods: [makeClod({ motivation: 0.2 })],
      player: playerAt(100, 100 + tuning.range),
    })
    expect(swingOut(at).state.clods[0]?.motivation).toBeCloseTo(0.4)
    const beyond = makeState({
      clods: [makeClod({ motivation: 0.2 })],
      player: playerAt(100, 100 + tuning.range + tuning.clodHitRadius + 1),
    })
    expect(swingOut(beyond).state.clods[0]?.motivation).toBe(0.2)
  })

  it('hits a Clod inside the player body', () => {
    const state = makeState({
      clods: [makeClod({ motivation: 0.2 })],
      player: playerAt(100, 104),
    })
    expect(swingOut(state).state.clods[0]?.motivation).toBeCloseTo(0.4)
  })

  it('misses a Clod behind the player', () => {
    const state = makeState({
      clods: [makeClod({ motivation: 0.2 })],
      player: playerAt(100, 60),
    })
    const result = swingOut(state)
    expect(result.state.clods[0]?.motivation).toBe(0.2)
    expect(result.events).toHaveLength(1)
  })

  it('hits a Clod just inside the arc edge and misses one outside it', () => {
    const half = tuning.arcWidth / 2
    const stateWithSeatAt = (offset: number) => {
      const base = makeState({
        clods: [makeClod({ motivation: 0.2 })],
        player: playerAt(0, 0),
      })
      const desk = base.office.desks[0]
      if (desk === undefined) throw new Error('no desk')
      const seat = {
        x: Math.cos(-Math.PI / 2 + offset) * 40,
        y: Math.sin(-Math.PI / 2 + offset) * 40,
      }
      return { ...base, office: { ...base.office, desks: [{ ...desk, seat }] } }
    }
    expect(swingOut(stateWithSeatAt(half - 0.05)).state.clods[0]?.motivation).toBeCloseTo(0.4)
    expect(swingOut(stateWithSeatAt(half + 0.3)).state.clods[0]?.motivation).toBe(0.2)
  })

  it('aims at a point and hits what is there', () => {
    const state = makeState({
      clods: [makeClod({ id: 'clod-2', deskId: 'desk-2', motivation: 0.2 })],
      player: playerAt(150, 100),
    })
    const result = swingOut(
      state,
      makeInput({ actions: [{ kind: 'whip', aim: { kind: 'point', target: { x: 400, y: 100 } } }] }),
    )
    expect(result.state.clods[0]?.motivation).toBeCloseTo(0.4)
  })

  it('hits several Clods and a troll in one sweep, skipping those outside', () => {
    const base = makeState()
    const [desk1, desk2] = base.office.desks
    if (desk1 === undefined || desk2 === undefined) throw new Error('no desks')
    // Both seats 30 ahead and 15 to each side of a player at (115, 130).
    const state = makeState({
      office: { ...base.office, desks: [desk1, { ...desk2, seat: { x: 130, y: 100 } }] },
      clods: [
        makeClod({ id: 'clod-1', deskId: 'desk-1', motivation: 0.2 }),
        makeClod({ id: 'clod-2', deskId: 'desk-2', motivation: 0.6 }),
      ],
      trolls: [makeTroll('troll-7', 115, 80), makeTroll('troll-8', 115, 300)],
      player: playerAt(115, 130),
    })
    const result = swingOut(state)
    expect(result.state.clods[0]?.motivation).toBeCloseTo(0.4)
    expect(result.state.clods[1]?.motivation).toBeCloseTo(0.8)
    expect(result.state.tokens).toBe(8 + 4)
    expect(result.state.trolls.map((troll) => troll.health)).toEqual([2, 3])
    expect(result.events.map((event) => event.kind)).toEqual([
      'whip-cracked',
      'clod-whipped',
      'clod-whipped',
      'troll-hit',
    ])
  })

  it('hits a troll and its Clod together, and defeats the troll at zero', () => {
    const state = makeState({
      clods: [makeClod({ motivation: 0.2, activity: { kind: 'distracted', trollId: 'troll-7' } })],
      trolls: [makeTroll('troll-7', 100, 90, 1)],
    })
    const result = swingOut(state)
    expect(result.state.trolls).toHaveLength(0)
    expect(result.state.clods[0]?.activity).toEqual({ kind: 'working' })
    expect(result.state.clods[0]?.motivation).toBeCloseTo(0.4)
    expect(result.events.map((event) => event.kind)).toEqual([
      'whip-cracked',
      'clod-whipped',
      'troll-hit',
      'troll-defeated',
    ])
  })

  it('takes trollDamage off a troll that survives', () => {
    const state = makeState({ clods: [], trolls: [makeTroll('troll-7', 100, 100)] })
    const result = swingOut(state)
    expect(result.state.trolls[0]?.health).toBe(3 - tuning.trollDamage)
  })

  it('ignores a troll out of the arc', () => {
    const state = makeState({ clods: [], trolls: [makeTroll('troll-7', 300, 250)] })
    const result = swingOut(state)
    expect(result.state.trolls[0]?.health).toBe(3)
  })

  it('refills a distracted Clod without ending the distraction', () => {
    const state = makeState({
      clods: [makeClod({ motivation: 0.2, activity: { kind: 'distracted', trollId: 'troll-7' } })],
      trolls: [makeTroll('troll-7', 300, 250)],
    })
    const result = swingOut(state)
    expect(result.state.clods[0]?.activity.kind).toBe('distracted')
    expect(result.state.tokens).toBeGreaterThan(0)
  })

  it('rate-limits a full Clod caught in the arc', () => {
    const result = swingOut(makeState())
    expect(result.state.clods[0]?.activity.kind).toBe('rate-limited')
    expect(result.state.tokens).toBe(0)
  })
})

describe('swing timing', () => {
  it('a new whip press mid-swing cancels the old swing and starts a new one', () => {
    const swung = rule(makeState({ clods: [] }), whipInput).state
    const mid = rule(swung, makeInput({ stepSeconds: tuning.swingSeconds / 2 })).state
    const again = rule(mid, whipInput)
    expect(again.events).toEqual([{ kind: 'whip-cracked', aimAngle: -Math.PI / 2 }])
    expect(again.state.player.whip).toEqual({
      kind: 'swinging',
      aimAngle: -Math.PI / 2,
      arcWidth: tuning.arcWidth,
      range: tuning.range,
      progress: 0,
    })
  })

  it('a cancelled swing does not hit what it had not reached, and the new one does', () => {
    const base = makeState()
    const desk = base.office.desks[0]
    if (desk === undefined) throw new Error('no desk')
    // A seat near the far edge: 0.7 rad from the aim, inside the 0.8 rad half-arc.
    const seat = { x: Math.cos(-Math.PI / 2 + 0.7) * 40, y: Math.sin(-Math.PI / 2 + 0.7) * 40 }
    const state = {
      ...base,
      player: playerAt(0, 0),
      office: { ...base.office, desks: [{ ...desk, seat }] },
      clods: [makeClod({ motivation: 0.2 })],
    }
    const cancelled = rule(state, whipInput)
    const cancelling = rule(
      cancelled.state,
      makeInput({ stepSeconds: tuning.swingSeconds * 0.3 }),
    )
    expect(cancelling.state.clods[0]?.motivation).toBe(0.2)
    const restarted = rule(cancelling.state, whipInput).state
    expect(restarted.clods[0]?.motivation).toBe(0.2)
    const finished = rule(restarted, makeInput({ stepSeconds: tuning.swingSeconds }))
    expect(finished.state.clods[0]?.motivation).toBeCloseTo(0.4)
  })

  it('hits a target once, when the leading edge passes it', () => {
    const base = makeState()
    const desk = base.office.desks[0]
    if (desk === undefined) throw new Error('no desk')
    // A seat dead ahead: the edge reaches it at about progress 0.29 (fraction 0.5).
    const state = {
      ...base,
      player: playerAt(0, 0),
      office: { ...base.office, desks: [{ ...desk, seat: { x: 0, y: -40 } }] },
      clods: [makeClod({ motivation: 0.2 })],
    }
    const cracked = rule(state, whipInput)
    expect(cracked.state.clods[0]?.motivation).toBe(0.2)
    const early = rule(cracked.state, makeInput({ stepSeconds: tuning.swingSeconds * 0.1 }))
    expect(early.state.clods[0]?.motivation).toBe(0.2)
    const passed = rule(early.state, makeInput({ stepSeconds: tuning.swingSeconds * 0.4 }))
    expect(passed.state.clods[0]?.motivation).toBeCloseTo(0.4)
    const rest = rule(passed.state, makeInput({ stepSeconds: tuning.swingSeconds }))
    const whipped = [...cracked.events, ...early.events, ...passed.events, ...rest.events]
      .filter((event) => event.kind === 'clod-whipped')
    expect(whipped).toHaveLength(1)
  })

  it('cannot start a swing without input while it is swinging and then becomes ready', () => {
    const state = makeState({ clods: [makeClod({ motivation: 0.2 })] })
    const swung = rule(state, whipInput).state
    const during = rule(swung, makeInput())
    expect(during.state.player.whip.kind).toBe('swinging')
    const done = rule(swung, makeInput({ stepSeconds: 1 }))
    expect(done.state.player.whip).toEqual({ kind: 'ready' })
  })

  it('advances progress during the swing', () => {
    const swung = rule(makeState({ clods: [] }), whipInput).state
    const next = rule(swung, makeInput({ stepSeconds: tuning.swingSeconds / 2 })).state
    expect(next.player.whip.kind === 'swinging' && next.player.whip.progress).toBeCloseTo(0.5)
  })

  it('does nothing without a whip action', () => {
    const state = makeState()
    expect(rule(state, makeInput())).toEqual({ state, events: [] })
  })
})
