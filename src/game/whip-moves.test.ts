import { describe, expect, it } from 'vitest'
import { Troll } from '../core'
import type { GameAction, GameEvent, GameState, StepResult } from '../core'
import { makeClod, makeInput, makePlayer, makeState, withoutCriticals } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'
import { createWhipRule } from './whip'
import { chargeLevelAt, chargeRose, moveUnlockedAt } from './whip-moves'
import { whipStats } from './whip-stats'

const tuning = withoutCriticals(DEFAULT_GAME_TUNING)
const whip = tuning.whip
const rule = createWhipRule(tuning)
const PRESS: GameAction = { kind: 'whip', aim: { kind: 'facing' } }
const HOLD: GameAction = { kind: 'whip-held' }
const STEP = 1 / 60

/** Default state with the whip at `level`. Clod 1 sits 40 units above the player, in reach. */
function atLevel(level: number, motivation = 0): GameState {
  return makeState({
    player: makePlayer({ whipLevel: level }),
    clods: [makeClod({ motivation })],
  })
}

/** Runs the rule for `seconds` in steps of `STEP` with the same actions each step. */
function run(state: GameState, seconds: number, actions: readonly GameAction[]): StepResult {
  let current = state
  const events: GameEvent[] = []
  for (let elapsed = 0; elapsed < seconds - 1e-9; elapsed += STEP) {
    const step = rule(current, makeInput({ actions: [...actions], stepSeconds: STEP }))
    current = step.state
    events.push(...step.events)
  }
  return { state: current, events }
}

function kinds(events: readonly GameEvent[]): readonly GameEvent['kind'][] {
  return events.map((event) => event.kind)
}

/** Press and keep holding until the lash at `state`'s level has ended. */
function lashAndHold(state: GameState): StepResult {
  const pressed = rule(state, makeInput({ actions: [PRESS, HOLD], stepSeconds: STEP }))
  const swing = whipStats(tuning, state.player.whipLevel).swingSeconds
  const rest = run(pressed.state, swing + STEP, [HOLD])
  return { state: rest.state, events: [...pressed.events, ...rest.events] }
}

describe('whip moves by level', () => {
  it('unlocks the backhand at 1, the charge spin at 2 and the long charge at 4', () => {
    expect([0, 1, 2, 3, 4].map((level) => moveUnlockedAt(level, whip))).toEqual([
      'none',
      'backhand',
      'charge-spin',
      'none',
      'long-charge',
    ])
  })

  it('charges only once unlocked and held long enough', () => {
    const { charged, overcharged } = whip.charge
    expect(chargeLevelAt(10, 1, whip)).toBe('none')
    expect(chargeLevelAt(charged.holdSeconds - 0.01, 2, whip)).toBe('none')
    expect(chargeLevelAt(charged.holdSeconds, 2, whip)).toBe('charged')
    expect(chargeLevelAt(10, 3, whip)).toBe('charged')
    expect(chargeLevelAt(overcharged.holdSeconds, 4, whip)).toBe('overcharged')
  })

  it('compares charge levels', () => {
    expect(chargeRose('none', 'charged')).toBe(true)
    expect(chargeRose('charged', 'overcharged')).toBe(true)
    expect(chargeRose('charged', 'charged')).toBe(false)
    expect(chargeRose('overcharged', 'charged')).toBe(false)
  })
})

describe('lash snap', () => {
  it('snaps the tip once per lash', () => {
    const result = run(atLevel(0, 1), 1, [])
    expect(kinds(result.events)).toEqual([])
    const pressed = rule(atLevel(0, 1), makeInput({ actions: [PRESS] }))
    const rest = run(pressed.state, whip.swingSeconds + STEP, [])
    const snaps = rest.events.filter((event) => event.kind === 'whip-snapped')
    expect(snaps).toEqual([{ kind: 'whip-snapped', level: 0 }])
  })
})

describe('backhand combo', () => {
  /** Lashes at `level`, then runs the lash to `progress` of its length. */
  function lashTo(level: number, progress: number): GameState {
    const pressed = rule(atLevel(level, 1), makeInput({ actions: [PRESS] })).state
    const swing = whipStats(tuning, level).swingSeconds
    return rule(pressed, makeInput({ stepSeconds: swing * progress })).state
  }

  it('chains a lash back the other way when pressed late in a lash', () => {
    const late = lashTo(1, whip.backhand.windowStart + 0.05)
    const back = rule(late, makeInput({ actions: [PRESS] }))
    expect(back.events[0]).toMatchObject({ kind: 'whip-cracked', direction: -1 })
    expect(back.state.player.whip).toMatchObject({ kind: 'swinging', direction: -1, progress: 0 })
  })

  it('alternates forehand and backhand', () => {
    const late = lashTo(1, 0.9)
    const back = rule(late, makeInput({ actions: [PRESS] })).state
    const swing = whipStats(tuning, 1).swingSeconds
    const backLate = rule(back, makeInput({ stepSeconds: swing * 0.9 })).state
    const forth = rule(backLate, makeInput({ actions: [PRESS] }))
    expect(forth.state.player.whip).toMatchObject({ kind: 'swinging', direction: 1 })
  })

  it('ignores a press before the combo window', () => {
    const early = lashTo(1, whip.backhand.windowStart - 0.1)
    const pressed = rule(early, makeInput({ actions: [PRESS] }))
    expect(kinds(pressed.events)).not.toContain('whip-cracked')
    expect(pressed.state.player.whip).toMatchObject({ kind: 'swinging', direction: 1 })
  })

  it('is not there at the starting whip', () => {
    const late = lashTo(0, 0.9)
    const pressed = rule(late, makeInput({ actions: [PRESS] }))
    expect(kinds(pressed.events)).not.toContain('whip-cracked')
  })
})

describe('charge spin', () => {
  it('starts charging when the whip is still held as the lash ends', () => {
    const held = lashAndHold(atLevel(2, 1))
    expect(held.state.player.whip).toMatchObject({ kind: 'charging', level: 'none' })
    expect(held.state.player.speedMultiplier).toBeCloseTo(whip.charge.walkMultiplier)
  })

  it('does not charge before the spin is unlocked', () => {
    const held = lashAndHold(atLevel(1, 1))
    expect(held.state.player.whip).toEqual({ kind: 'ready' })
  })

  it('lets go without a spin when released too early', () => {
    const held = lashAndHold(atLevel(2, 1))
    const short = run(held.state, whip.charge.charged.holdSeconds / 2, [HOLD])
    const released = rule(short.state, makeInput())
    expect(released.events).toEqual([])
    expect(released.state.player.whip).toEqual({ kind: 'ready' })
  })

  it('reports the charge once ready, and spins on release', () => {
    const held = lashAndHold(atLevel(2, 1))
    const charged = run(held.state, whip.charge.charged.holdSeconds + STEP, [HOLD])
    expect(charged.events).toEqual([{ kind: 'whip-charged', power: 'charged' }])
    const released = rule(charged.state, makeInput())
    expect(released.events[0]).toEqual({ kind: 'whip-spun', power: 'charged' })
    const spin = whip.charge.charged
    expect(released.state.player.whip).toMatchObject({
      kind: 'spinning',
      power: 'charged',
      turns: spin.turns,
      range: whipStats(tuning, 2).range * spin.rangeMultiplier,
      progress: 0,
    })
  })

  it('spins more turns at higher whip levels', () => {
    const held = lashAndHold(atLevel(3, 1))
    const charged = run(held.state, whip.charge.charged.holdSeconds + STEP, [HOLD])
    const spun = rule(charged.state, makeInput()).state.player.whip
    expect(spun).toMatchObject({ turns: whip.charge.charged.turns + whip.charge.charged.turnsPerLevel })
  })

  it('hits a Clod once per turn, with ignored presses, and ends ready', () => {
    // Level 3: two full turns.
    const held = lashAndHold(atLevel(3, 0))
    const charged = run(held.state, whip.charge.charged.holdSeconds + STEP, [HOLD])
    const released = rule(charged.state.withClods([makeClod({ motivation: 0 })]), makeInput())
    const spinning = released.state.player.whip
    if (spinning.kind !== 'spinning') throw new Error('expected a spin')
    const rest = run(released.state, spinning.seconds, [PRESS])
    const events = [...released.events, ...rest.events]
    expect(events.filter((event) => event.kind === 'clod-whipped')).toHaveLength(2)
    expect(events.filter((event) => event.kind === 'whip-snapped')).toHaveLength(2)
    expect(kinds(events)).not.toContain('whip-cracked')
    expect(rest.state.player.whip).toEqual({ kind: 'ready' })
  })

  it('refills more per hit than a lash', () => {
    const held = lashAndHold(atLevel(2, 1))
    const charged = run(held.state, whip.charge.charged.holdSeconds + STEP, [HOLD])
    const released = rule(charged.state.withClods([makeClod({ motivation: 0 })]), makeInput())
    const hit = released.events.find((event) => event.kind === 'clod-whipped')
    const pressed = rule(atLevel(2, 0), makeInput({ actions: [PRESS] }))
    const lashed = run(pressed.state, whipStats(tuning, 2).swingSeconds, [])
    const lash = lashed.events.find((event) => event.kind === 'clod-whipped')
    if (hit?.kind !== 'clod-whipped' || lash?.kind !== 'clod-whipped') throw new Error('expected hits')
    const ratio = whip.charge.charged.refillMultiplier
    expect(ratio).toBeGreaterThan(1)
    expect(hit.motivationGained).toBeCloseTo(lash.motivationGained * ratio)
  })

  it('damages an enemy more per hit than a lash', () => {
    const troll = new Troll({
      id: 'enemy-1',
      variant: 'eta-guy',
      level: 1,
      position: { x: 100, y: 100 },
      radius: 10,
      health: 1000,
      maxHealth: 1000,
      secondsUntilAttack: 0,
      push: { kind: 'none' },
      activity: { kind: 'spamming', clodId: 'clod-1', secondsUntilHit: 0 },
    })
    const held = lashAndHold(atLevel(2, 1))
    const charged = run(held.state, whip.charge.charged.holdSeconds + STEP, [HOLD])
    const released = rule(charged.state.withEnemies([troll]), makeInput())
    const hit = released.events.find((event) => event.kind === 'enemy-hit')
    const lashDamage = whipStats(tuning, 2).enemyDamage
    expect(hit).toMatchObject({ damage: Math.round(lashDamage * whip.charge.charged.damageMultiplier) })
  })
})

describe('queued charge after a spin', () => {
  /** A level 2 spin just released, with the player's whip button up. */
  function spinStarted(): StepResult {
    const held = lashAndHold(atLevel(2, 1))
    const charged = run(held.state, whip.charge.charged.holdSeconds + STEP, [HOLD])
    return rule(charged.state, makeInput({ stepSeconds: STEP }))
  }

  function spinSeconds(state: GameState): number {
    const spin = state.player.whip
    if (spin.kind !== 'spinning') throw new Error('expected a spin')
    return spin.seconds
  }

  it('starts charging right when the spin ends if pressed and held during it', () => {
    const spun = spinStarted()
    const queued = rule(spun.state, makeInput({ actions: [PRESS, HOLD], stepSeconds: STEP }))
    expect(queued.state.player.whip).toMatchObject({ kind: 'spinning', chargeQueued: true })
    const rest = run(queued.state, spinSeconds(spun.state), [HOLD])
    expect(rest.state.player.whip).toMatchObject({ kind: 'charging', level: 'none' })
    const charge = rest.state.player.whip
    if (charge.kind !== 'charging') throw new Error('expected a charge')
    expect(charge.seconds).toBeLessThanOrEqual(STEP * 1.5)
    expect(rest.state.player.speedMultiplier).toBeCloseTo(whip.charge.walkMultiplier)
    expect(kinds(rest.events)).not.toContain('whip-cracked')
  })

  it('does nothing if released before the spin ends', () => {
    const spun = spinStarted()
    const queued = rule(spun.state, makeInput({ actions: [PRESS, HOLD], stepSeconds: STEP }))
    const released = rule(queued.state, makeInput({ stepSeconds: STEP }))
    expect(released.state.player.whip).toMatchObject({ kind: 'spinning', chargeQueued: false })
    const rest = run(released.state, spinSeconds(spun.state), [HOLD])
    expect(rest.state.player.whip).toEqual({ kind: 'ready' })
    expect(kinds(rest.events)).not.toContain('whip-cracked')
  })

  it('does not queue by holding through the spin without a new press', () => {
    const spun = spinStarted()
    const rest = run(spun.state, spinSeconds(spun.state), [HOLD])
    expect(rest.state.player.whip).toEqual({ kind: 'ready' })
  })

  it('does not charge if the charge is not unlocked', () => {
    const spun = spinStarted()
    const downgraded = spun.state.withPlayer(spun.state.player.whipUpgradedTo(1))
    const queued = rule(downgraded, makeInput({ actions: [PRESS, HOLD], stepSeconds: STEP }))
    const rest = run(queued.state, spinSeconds(spun.state), [HOLD])
    expect(rest.state.player.whip).toEqual({ kind: 'ready' })
  })

  it('charges and spins normally on release after the queue', () => {
    const spun = spinStarted()
    const queued = rule(spun.state, makeInput({ actions: [PRESS, HOLD], stepSeconds: STEP }))
    const charging = run(queued.state, spinSeconds(spun.state), [HOLD])
    const charged = run(charging.state, whip.charge.charged.holdSeconds + STEP, [HOLD])
    expect(charged.events).toEqual([{ kind: 'whip-charged', power: 'charged' }])
    const released = rule(charged.state, makeInput({ stepSeconds: STEP }))
    expect(released.events[0]).toEqual({ kind: 'whip-spun', power: 'charged' })
    expect(released.state.player.whip).toMatchObject({ kind: 'spinning', chargeQueued: false })
  })
})

describe('long charge', () => {
  it('overcharges at the last level when held long enough, for a bigger spin', () => {
    const held = lashAndHold(atLevel(4, 1))
    const long = run(held.state, whip.charge.overcharged.holdSeconds + STEP, [HOLD])
    expect(long.events).toEqual([
      { kind: 'whip-charged', power: 'charged' },
      { kind: 'whip-charged', power: 'overcharged' },
    ])
    const released = rule(long.state, makeInput())
    expect(released.events[0]).toEqual({ kind: 'whip-spun', power: 'overcharged' })
    const spin = whip.charge.overcharged
    expect(released.state.player.whip).toMatchObject({
      kind: 'spinning',
      power: 'overcharged',
      turns: spin.turns,
      range: whipStats(tuning, 4).range * spin.rangeMultiplier,
    })
  })

  it('stays at the plain charge below the last level', () => {
    const held = lashAndHold(atLevel(3, 1))
    const long = run(held.state, whip.charge.overcharged.holdSeconds + 0.5, [HOLD])
    expect(long.events).toEqual([{ kind: 'whip-charged', power: 'charged' }])
  })
})
