import { describe, expect, it } from 'vitest'
import { Troll } from '../core'
import type { GameAction, GameEvent, GameState, StepResult } from '../core'
import { makeClod, makeInput, makePlayer, makeState, withoutCriticals } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'
import { createWhipRule } from './whip'
import { chargeLevelAt, chargeRose, holdScale, holdSecondsAt, movesUnlockedAt, spinRange } from './whip-moves'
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

/**
 * Holds the button from ready, which begins a charge with nothing built up yet. The Clods are
 * removed, so the auto attack does not lash alongside it.
 */
function startCharge(state: GameState): StepResult {
  return rule(state.withClods([]), makeInput({ actions: [HOLD], stepSeconds: 0 }))
}

/**
 * Charging below the auto attack: a lash, then the button held through its end. No Clods, so the
 * lash hits nothing.
 */
function chargingAfterLash(level: number): StepResult {
  const lashed = rule(atLevel(level).withClods([]), makeInput({ actions: [PRESS] }))
  return run(lashed.state, whipStats(tuning, level).swingSeconds + 2 * STEP, [HOLD])
}

describe('whip moves by level', () => {
  it('unlocks the backhand and charge spin at 1, long charge at 2 and auto attack at 3', () => {
    expect([0, 1, 2, 3, 4, 5].map((level) => movesUnlockedAt(level, whip))).toEqual([
      [],
      ['backhand', 'charge-spin'],
      ['long-charge'],
      ['auto-attack'],
      [],
      [],
    ])
  })

  it('shortens both holds by 15%, 35% and 65% at levels 3, 4 and 5', () => {
    const { charged, overcharged } = whip.charge
    expect([0, 1, 2, 3, 4, 5].map((level) => holdScale(level, whip))).toEqual([1, 1, 1, 0.85, 0.65, 0.35])
    expect(holdSecondsAt('charged', 5, whip)).toBeCloseTo(charged.holdSeconds * 0.35)
    expect(holdSecondsAt('overcharged', 4, whip)).toBeCloseTo(overcharged.holdSeconds * 0.65)
  })

  it('charges only once unlocked and held long enough', () => {
    const { charged, overcharged } = whip.charge
    expect(chargeLevelAt(10, 0, whip)).toBe('none')
    expect(chargeLevelAt(charged.holdSeconds - 0.01, 1, whip)).toBe('none')
    expect(chargeLevelAt(charged.holdSeconds, 1, whip)).toBe('charged')
    expect(chargeLevelAt(holdSecondsAt('charged', 3, whip), 3, whip)).toBe('charged')
    expect(chargeLevelAt(overcharged.holdSeconds, 2, whip)).toBe('overcharged')
    expect(chargeLevelAt(holdSecondsAt('overcharged', 5, whip), 5, whip)).toBe('overcharged')
  })

  it('reaches half as far again with the spin and twice as far with the long one', () => {
    expect([3, 4, 5].map((level) => spinRange('charged', level, whip))).toEqual([120, 138, 156])
    expect([4, 5].map((level) => spinRange('overcharged', level, whip))).toEqual([184, 208])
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
  it('walks slower while charging', () => {
    const held = startCharge(atLevel(3, 1))
    expect(held.state.player.whip).toMatchObject({ kind: 'charging', level: 'none' })
    expect(held.state.player.speedMultiplier).toBeCloseTo(whip.charge.walkMultiplier)
  })

  it('does not charge before the spin is unlocked', () => {
    const pressed = rule(atLevel(0, 1), makeInput({ actions: [PRESS, HOLD] }))
    const rest = run(pressed.state, whipStats(tuning, 0).swingSeconds + STEP, [HOLD])
    expect(rest.state.player.whip).toEqual({ kind: 'ready' })
  })

  it('lets go without a spin when released too early', () => {
    const held = startCharge(atLevel(3, 1))
    const short = run(held.state, whip.charge.charged.holdSeconds / 2, [HOLD])
    const released = rule(short.state, makeInput())
    expect(released.events).toEqual([])
    expect(released.state.player.whip).toEqual({ kind: 'ready' })
  })

  it('reports the charge once ready, and spins on release', () => {
    const held = startCharge(atLevel(3, 1))
    const charged = run(held.state, whip.charge.charged.holdSeconds + STEP, [HOLD])
    expect(charged.events).toEqual([{ kind: 'whip-charged', power: 'charged' }])
    const released = rule(charged.state, makeInput())
    expect(released.events[0]).toEqual({ kind: 'whip-spun', power: 'charged' })
    expect(released.state.player.whip).toMatchObject({
      kind: 'spinning',
      power: 'charged',
      // Level 3 is two half-turn steps above the unlock at level 1.
      turns: whip.charge.charged.turns + 2 * whip.charge.charged.turnsPerLevel,
      range: spinRange('charged', 3, whip),
      progress: 0,
    })
  })

  it('spins more turns at higher whip levels', () => {
    const held = startCharge(atLevel(4, 1))
    const charged = run(held.state, holdSecondsAt('charged', 4, whip) + STEP, [HOLD])
    const spun = rule(charged.state, makeInput()).state.player.whip
    expect(spun).toMatchObject({ turns: whip.charge.charged.turns + 3 * whip.charge.charged.turnsPerLevel })
  })

  it('hits a Clod once per turn, with ignored presses, and ends ready', () => {
    // Level 2, released at the plain charge: two full turns.
    const held = chargingAfterLash(2)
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
    const held = startCharge(atLevel(3, 1))
    const charged = run(held.state, whip.charge.charged.holdSeconds + STEP, [HOLD])
    const released = rule(charged.state.withClods([makeClod({ motivation: 0 })]), makeInput())
    const hit = released.events.find((event) => event.kind === 'clod-whipped')
    const started = rule(atLevel(3, 0), makeInput())
    const lashed = run(started.state, whipStats(tuning, 3).swingSeconds, [])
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
      maxHealth: 1000,      push: { kind: 'none' },
      activity: { kind: 'spamming', clodId: 'clod-1', secondsUntilHit: 0 },
    })
    const held = startCharge(atLevel(3, 1))
    const charged = run(held.state, whip.charge.charged.holdSeconds + STEP, [HOLD])
    const released = rule(charged.state.withEnemies([troll]), makeInput())
    const hit = released.events.find((event) => event.kind === 'enemy-hit')
    const lashDamage = whipStats(tuning, 3).enemyDamage
    expect(hit).toMatchObject({ damage: Math.round(lashDamage * whip.charge.charged.damageMultiplier) })
  })
})

describe('queued charge after a spin', () => {
  /**
   * A level 3 spin just released, with the player's whip button up. The Clods are then removed, so
   * the auto attack does not lash after it.
   */
  function spinStarted(): StepResult {
    const held = startCharge(atLevel(3, 1))
    const charged = run(held.state, whip.charge.charged.holdSeconds + STEP, [HOLD])
    const released = rule(charged.state, makeInput({ stepSeconds: STEP }))
    return { state: released.state.withClods([]), events: released.events }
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
    const rest = run(released.state, spinSeconds(spun.state), [])
    expect(rest.state.player.whip).toEqual({ kind: 'ready' })
  })

  it('charges from the step after the spin when the button is only held', () => {
    const spun = spinStarted()
    const rest = run(spun.state, spinSeconds(spun.state) + STEP, [HOLD])
    expect(rest.state.player.whip).toMatchObject({ kind: 'charging', level: 'none' })
  })

  it('does not charge if the charge is not unlocked', () => {
    const spun = spinStarted()
    const downgraded = spun.state.withPlayer(spun.state.player.whipUpgradedTo(0))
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
  it('overcharges from level 2 when held long enough, for a bigger spin', () => {
    const held = chargingAfterLash(2)
    const long = run(held.state, whip.charge.overcharged.holdSeconds + STEP, [HOLD])
    expect(long.events).toEqual([
      { kind: 'whip-charged', power: 'charged' },
      { kind: 'whip-charged', power: 'overcharged' },
    ])
    const released = rule(long.state, makeInput())
    expect(released.events[0]).toEqual({ kind: 'whip-spun', power: 'overcharged' })
    expect(released.state.player.whip).toMatchObject({
      kind: 'spinning',
      power: 'overcharged',
      turns: whip.charge.overcharged.turns,
      range: spinRange('overcharged', 2, whip),
    })
  })

  it('stays at the plain charge below level 2', () => {
    const held = chargingAfterLash(1)
    const long = run(held.state, whip.charge.overcharged.holdSeconds + 0.5, [HOLD])
    expect(long.events).toEqual([{ kind: 'whip-charged', power: 'charged' }])
  })
})
