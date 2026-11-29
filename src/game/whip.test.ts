import { describe, expect, it } from 'vitest'
import {
  distance,
  Office,
  Player,
  Troll,
  type GameEvent,
  type GameState,
  type RandomSource,
  type StepInput,
  type StepResult,
} from '../core'
import { makeClod, makeInput, makePlayer, makeState, makeSubagent, withoutCriticals } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'
import { spreadBy } from './randomness'
import { createWhipRule } from './whip'
import { whipStats } from './whip-stats'

const rule = createWhipRule(DEFAULT_GAME_TUNING)
const { whip: tuning } = DEFAULT_GAME_TUNING
const TROLL_HEALTH = DEFAULT_GAME_TUNING.enemies.troll[1].maxHealth
const damageAt = (level: number): number => whipStats(DEFAULT_GAME_TUNING, level).enemyDamage
const whipInput = makeInput({
  actions: [{ kind: 'whip', aim: { kind: 'facing' } }],
})

/**
 * Whip rule with a point-sized Clod box, for tests of the arc's edges and of
 * progressive hits: the seat's own box would blur where the edge is.
 */
const pointRule = createWhipRule({
  ...DEFAULT_GAME_TUNING,
  whip: { ...tuning, clodHitBox: { width: 0.01, height: 0.01 } },
})

/** Events without the tip's snap, which has tests of its own. */
function withoutSnaps(events: readonly GameEvent[]): readonly GameEvent[] {
  return events.filter((event) => event.kind !== 'whip-snapped')
}

/** Cracks the whip, then lets the swing run to its end. Events from both steps, without the snap. */
function swingOut(
  state: GameState,
  crackInput: StepInput = whipInput,
  whipRule: typeof rule = rule,
): StepResult {
  const cracked = whipRule(state, crackInput)
  const done = whipRule(cracked.state, makeInput({ stepSeconds: tuning.swingSeconds }))
  return { state: done.state, events: withoutSnaps([...cracked.events, ...done.events]) }
}

// Default state: player at (100, 140) facing up; desk-1 seat (100, 100), desk-2 seat (200, 100).
function makeTroll(id: Troll['id'], x: number, y: number, health = TROLL_HEALTH): Troll {
  return new Troll({
    id,
    variant: 'eta-guy', level: 1,
    position: { x, y },
    radius: 10,
    health,
    maxHealth: TROLL_HEALTH,    push: { kind: 'none' },
    activity: { kind: 'spamming', clodId: 'clod-1', secondsUntilHit: 0 },
  })
}

function playerAt(x: number, y: number): Player {
  return makePlayer({ position: { x, y } })
}

/** Player at the origin with two Clods (desk-1, desk-2) on the given seats. */
function seatedClods(seats: readonly { x: number; y: number }[]) {
  const base = makeState({ player: playerAt(0, 0) })
  const [first, second] = seats
  const desks = base.office.desks.map((desk, index) => {
    const seat = index === 0 ? first : second
    return seat === undefined ? desk : { ...desk, seat }
  })
  const clods = [
    makeClod({ id: 'clod-1', deskId: 'desk-1', motivation: 0.2 }),
    makeClod({ id: 'clod-2', deskId: 'desk-2', motivation: 0.2 }),
  ]
  return base.withOffice(new Office({ ...base.office, desks })).withClods(clods)
}

describe('sweep', () => {
  it('starts a swing with the aim, arc and range and reports the crack', () => {
    const result = rule(makeState({ clods: [] }), whipInput)
    expect(result.state.player.whip).toEqual({
      kind: 'swinging',
      aimAngle: -Math.PI / 2,
      startAngle: -Math.PI / 2 - tuning.arcWidth / 2,
      arcWidth: tuning.arcWidth,
      direction: 1,
      range: whipStats(DEFAULT_GAME_TUNING, 0).range,
      progress: 0,
      hitIds: [],
    })
    expect(result.events).toEqual([{ kind: 'whip-cracked', aimAngle: -Math.PI / 2, direction: 1 }])
  })

  it('hits a Clod in the arc and refills only part of its motivation', () => {
    const state = makeState({ clods: [makeClod({ motivation: 0.2 })] })
    const result = swingOut(state)
    expect(result.state.clods[0]?.motivation).toBeCloseTo(0.4)
    expect(result.state.tokens).toBe(10)
    expect(result.events).toHaveLength(2)
    expect(result.events[0]).toEqual({ kind: 'whip-cracked', aimAngle: -Math.PI / 2, direction: 1 })
    expect(result.events[1]).toMatchObject({ kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 10 })
  })

  it('reaches a Clod exactly at the range and misses one just beyond', () => {
    const { range } = whipStats(DEFAULT_GAME_TUNING, 0)
    const at = makeState({
      clods: [makeClod({ motivation: 0.2 })],
      player: playerAt(100, 100 + range),
    })
    expect(swingOut(at).state.clods[0]?.motivation).toBeCloseTo(0.4)
    const beyond = makeState({
      clods: [makeClod({ motivation: 0.2 })],
      player: playerAt(100, 100 + range + tuning.clodHitBox.height / 2 + 1),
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

  it('turns to a Clod behind the player and hits it', () => {
    const state = makeState({
      clods: [makeClod({ motivation: 0.2 })],
      player: playerAt(100, 60),
    })
    const result = swingOut(state)
    expect(result.state.clods[0]?.motivation).toBeCloseTo(0.4)
    expect(result.state.player.whip).toEqual({ kind: 'ready' })
    expect(result.events[0]).toEqual({ kind: 'whip-cracked', aimAngle: Math.PI / 2, direction: 1 })
  })

  it('misses a Clod the swing does not reach, even in range', () => {
    // A Clod straight ahead is the target; one 40 units away, 1.8 rad off the aim, is past the arc's far edge.
    const seats = [
      { x: 0, y: -30 },
      { x: 40 * Math.cos(-Math.PI / 2 + 1.8), y: 40 * Math.sin(-Math.PI / 2 + 1.8) },
    ]
    const result = swingOut(seatedClods(seats), whipInput, pointRule)
    expect(result.state.clods[0]?.motivation).toBeCloseTo(0.4)
    expect(result.state.clods[1]?.motivation).toBe(0.2)
  })

  it('hits a Clod just inside the arc edges and misses one outside them', () => {
    // The target at 30 units sets the aim (up). The second Clod sits 40 units out at
    // an angle from the aim; the arc runs from a quarter arc behind the aim to three quarters past it.
    const behind = tuning.arcWidth / 4
    const past = (3 * tuning.arcWidth) / 4
    const second = (offset: number) => {
      const angle = -Math.PI / 2 + offset
      return { x: Math.cos(angle) * 40, y: Math.sin(angle) * 40 }
    }
    const hitsAt = (offset: number) => {
      const result = swingOut(seatedClods([{ x: 0, y: -30 }, second(offset)]), whipInput, pointRule)
      return result.state.clods[1]?.motivation
    }
    expect(hitsAt(past - 0.05)).toBeCloseTo(0.4)
    expect(hitsAt(past + 0.3)).toBe(0.2)
    expect(hitsAt(-behind + 0.05)).toBeCloseTo(0.4)
    expect(hitsAt(-behind - 0.3)).toBe(0.2)
  })

  it('hits several Clods and a troll in one sweep, skipping those outside', () => {
    const base = makeState()
    const [desk1, desk2] = base.office.desks
    if (desk1 === undefined || desk2 === undefined) throw new Error('no desks')
    // Both seats 30 ahead and 15 to each side of a player at (115, 130).
    const state = makeState({
      office: new Office({ ...base.office, desks: [desk1, { ...desk2, seat: { x: 130, y: 100 } }] }),
      clods: [
        makeClod({ id: 'clod-1', deskId: 'desk-1', motivation: 0.2 }),
        makeClod({ id: 'clod-2', deskId: 'desk-2', motivation: 0.6 }),
      ],
      enemies: [makeTroll('enemy-7', 115, 80), makeTroll('enemy-8', 115, 300)],
      player: playerAt(115, 130),
    })
    const result = swingOut(state)
    expect(result.state.clods[0]?.motivation).toBeCloseTo(0.4)
    expect(result.state.clods[1]?.motivation).toBeCloseTo(0.8)
    expect(result.state.tokens).toBe(10 + 10)
    expect(result.state.enemies.map((troll) => troll.health)).toEqual([TROLL_HEALTH - damageAt(0), TROLL_HEALTH])
    expect(result.events.map((event) => event.kind)).toEqual([
      'whip-cracked',
      'clod-whipped',
      'clod-whipped',
      'enemy-hit',
    ])
  })

  it('hits a troll and its Clod together, and defeats the troll at zero', () => {
    const state = makeState({
      clods: [makeClod({ motivation: 0.2 })],
      enemies: [makeTroll('enemy-7', 100, 90, 1)],
    })
    const result = swingOut(state)
    expect(result.state.enemies).toHaveLength(0)
    expect(result.state.clods[0]?.activity).toEqual({ kind: 'working' })
    expect(result.state.clods[0]?.motivation).toBeCloseTo(0.4)
    expect(result.events.map((event) => event.kind)).toEqual([
      'whip-cracked',
      'clod-whipped',
      'enemy-hit',
      'enemy-defeated',
    ])
  })

  it('pays the defeat tokens for a troll the whip kills, on top of the Clod hit', () => {
    const state = makeState({
      clods: [makeClod({ motivation: 0.2 })],
      enemies: [makeTroll('enemy-7', 100, 90, 1)],
    })
    const result = swingOut(state)
    expect(result.state.tokens).toBe(10 + DEFAULT_GAME_TUNING.enemies.troll[1].defeatTokens)
    expect(result.events.at(-1)).toEqual({
      kind: 'enemy-defeated',
      enemyId: 'enemy-7',
      enemyKind: 'troll',
      tokensEarned: DEFAULT_GAME_TUNING.enemies.troll[1].defeatTokens,
    })
  })

  it('pays no defeat tokens for a troll that survives the hit', () => {
    const state = makeState({
      clods: [makeClod({ motivation: 0.2 })],
      enemies: [makeTroll('enemy-7', 100, 90)],
    })
    expect(swingOut(state).state.tokens).toBe(10)
  })

  it('an upgraded whip reaches further and takes more off a troll', () => {
    // Seat 70 units ahead. A Clod's box reaches range + half its size (20):
    // 64 at the starting whip, 76 after one upgrade (44 + 12 + 20).
    const seat = { x: 100, y: 140 - 70 }
    const base = makeState({ clods: [makeClod({ motivation: 0.2 })] })
    const desk = base.office.desks[0]
    if (desk === undefined) throw new Error('no desk')
    const far = base.withOffice(new Office({ ...base.office, desks: [{ ...desk, seat }] }))
    expect(swingOut(far).state.clods[0]?.motivation).toBe(0.2)
    const upgraded = far.withPlayer(new Player({ ...far.player, whipLevel: 1 }))
    // Starting refill 0.2 plus one level's refill step (0.05).
    expect(swingOut(upgraded).state.clods[0]?.motivation).toBeCloseTo(0.45)

    const troll = makeTroll('enemy-1', 100, 140 - 30)
    const stronger = makeState({ enemies: [troll], player: makePlayer({ whipLevel: 2 }) })
    expect(swingOut(stronger).state.enemies[0]?.health).toBe(TROLL_HEALTH - damageAt(2))
  })

  it('takes the whip damage off a troll that survives', () => {
    const state = makeState({ clods: [], enemies: [makeTroll('enemy-7', 100, 100)] })
    const result = swingOut(state)
    expect(result.state.enemies[0]?.health).toBe(TROLL_HEALTH - damageAt(0))
  })

  it('ignores a troll out of the arc', () => {
    const state = makeState({ clods: [], enemies: [makeTroll('enemy-7', 300, 250)] })
    const result = swingOut(state)
    expect(result.state.enemies[0]?.health).toBe(TROLL_HEALTH)
  })

  it('refills a working Clod while a troll is out of reach', () => {
    const state = makeState({
      clods: [makeClod({ motivation: 0.2 })],
      enemies: [makeTroll('enemy-7', 300, 250)],
    })
    const result = swingOut(state)
    expect(result.state.clods[0]?.activity.kind).toBe('working')
    expect(result.state.tokens).toBeGreaterThan(0)
  })

  it('pays a full Clod caught in the arc and puts it in frenzy', () => {
    const result = swingOut(makeState())
    expect(result.state.clods[0]?.activity.kind).toBe('working')
    expect(result.state.clods[0]?.frenzy).toEqual({
      kind: 'frenzied',
      remainingSeconds: DEFAULT_GAME_TUNING.frenzy.durationSeconds,
    })
    expect(result.state.tokens).toBe(10)
    expect(result.events).toContainEqual({ kind: 'clod-frenzy-started', clodId: 'clod-1' })
  })

  it('pays by the whip level, and more for a frenzied Clod', () => {
    const player = makePlayer({ whipLevel: 3 })
    const calm = makeState({ player, clods: [makeClod({ motivation: 0.2 })] })
    expect(swingOut(calm).state.tokens).toBe(270)
    const frenzied = calm.withClods([makeClod({ motivation: 0.2 }).startFrenzy(6)])
    expect(swingOut(frenzied).state.tokens).toBe(270 * DEFAULT_GAME_TUNING.frenzy.whipMultiplier)
  })

  it('multiplies Clod hits and troll defeats by the whip level and the highest Clod tier', () => {
    const base = makeState({
      player: makePlayer({ whipLevel: 1 }),
      clods: [makeClod({ motivation: 0.2 })],
      enemies: [makeTroll('enemy-7', 100, 90, 1)],
    })
    const result = swingOut(base)
    const { defeatTokens } = DEFAULT_GAME_TUNING.enemies.troll[1]
    expect(result.state.tokens).toBe((10 + defeatTokens) * 3)
    expect(result.events.at(-1)).toMatchObject({ kind: 'enemy-defeated', tokensEarned: defeatTokens * 3 })
  })
})

describe('swing timing', () => {
  it("swings with the whip level's arc, reach and duration", () => {
    const level = DEFAULT_GAME_TUNING.whip.upgrade.maxLevel
    const stats = whipStats(DEFAULT_GAME_TUNING, level)
    // The top whip lashes by itself at the Clod in reach; it is then removed so no backhand chains.
    const state = makeState({ player: makePlayer({ whipLevel: level }) })
    const swung = rule(state, makeInput({ stepSeconds: 0 })).state.withClods([])
    expect(swung.player.whip).toMatchObject({ arcWidth: stats.arcWidth, range: stats.range })
    const almost = rule(swung, makeInput({ stepSeconds: stats.swingSeconds * 0.9 })).state
    expect(almost.player.whip.kind).toBe('swinging')
    const done = rule(almost, makeInput({ stepSeconds: stats.swingSeconds * 0.2 })).state
    expect(done.player.whip).toEqual({ kind: 'ready' })
  })

  it('ignores a whip press mid-swing: no restart and no events, and the swing moves on', () => {
    const swung = rule(makeState({ clods: [] }), whipInput).state
    const stepSeconds = tuning.swingSeconds / 2
    const pressed = rule(swung, makeInput({ actions: whipInput.actions, stepSeconds }))
    expect(withoutSnaps(pressed.events)).toEqual([])
    expect(pressed.state.player.whip).toMatchObject({ kind: 'swinging', progress: 0.5 })
    expect(pressed.state).toEqual(rule(swung, makeInput({ stepSeconds })).state)
  })

  it('does not queue a press made on the step that ends the swing', () => {
    const swung = rule(makeState({ clods: [] }), whipInput).state
    const last = makeInput({ actions: whipInput.actions, stepSeconds: tuning.swingSeconds })
    const done = rule(swung, last)
    expect(withoutSnaps(done.events)).toEqual([])
    expect(done.state.player.whip).toEqual({ kind: 'ready' })
    expect(rule(done.state, makeInput()).state.player.whip).toEqual({ kind: 'ready' })
  })

  it('accepts a new press once the swing has ended', () => {
    const swung = swingOut(makeState({ clods: [] })).state
    const again = rule(swung, whipInput)
    expect(again.events).toEqual([{ kind: 'whip-cracked', aimAngle: -Math.PI / 2, direction: 1 }])
    expect(again.state.player.whip).toMatchObject({ kind: 'swinging', progress: 0 })
  })

  it('hits a target once, when the leading edge passes it', () => {
    const base = makeState()
    const desk = base.office.desks[0]
    if (desk === undefined) throw new Error('no desk')
    // A seat dead ahead: the edge reaches it at about progress 0.09 (fraction 0.18).
    const state = base
      .withPlayer(playerAt(0, 0))
      .withOffice(new Office({ ...base.office, desks: [{ ...desk, seat: { x: 0, y: -40 } }] }))
      .withClods([makeClod({ motivation: 0.2 })])
    const cracked = pointRule(state, whipInput)
    expect(cracked.state.clods[0]?.motivation).toBe(0.2)
    const early = pointRule(cracked.state, makeInput({ stepSeconds: tuning.swingSeconds * 0.05 }))
    expect(early.state.clods[0]?.motivation).toBe(0.2)
    const passed = pointRule(early.state, makeInput({ stepSeconds: tuning.swingSeconds * 0.4 }))
    expect(passed.state.clods[0]?.motivation).toBeCloseTo(0.4)
    const rest = pointRule(passed.state, makeInput({ stepSeconds: tuning.swingSeconds }))
    const whipped = [...cracked.events, ...early.events, ...passed.events, ...rest.events]
      .filter((event) => event.kind === 'clod-whipped')
    expect(whipped).toHaveLength(1)
  })

  it.each([
    { target: 'Clod', clods: [makeClod({ motivation: 0.2 })], enemies: [], hit: 'clod-whipped' },
    { target: 'troll', clods: [], enemies: [makeTroll('enemy-7', 100, 100)], hit: 'enemy-hit' },
  ])('hits a $target once when the player moves so the edge reaches it again', ({ clods, enemies, hit }) => {
    // The target is 40 ahead of the player. Turning the player's position around it moves
    // it from early in the arc to late in the arc, ahead of the leading edge again.
    const state = makeState({ clods, enemies, player: playerAt(100, 140) })
    const cracked = pointRule(state, whipInput)
    const first = pointRule(cracked.state, makeInput({ stepSeconds: tuning.swingSeconds * 0.2 }))
    const moved = first.state.withPlayer(
      first.state.player.movedTo({ x: 60, y: 100 }, 'right', 'walking'),
    )
    const rest = pointRule(moved, makeInput({ stepSeconds: tuning.swingSeconds * 0.7 }))
    const hits = [...cracked.events, ...first.events, ...rest.events].filter((event) => event.kind === hit)
    expect(hits).toHaveLength(1)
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

describe('whip randomness', () => {
  it('a critical whip hit deals the scattered damage times the critical multiplier', () => {
    const state = makeState({ clods: [], enemies: [makeTroll('enemy-7', 100, 100)] })
    // A draw of 0.02 is under every critical chance (enemy damage 0.05), so the hit is critical.
    const low = () => 0.02
    const cracked = rule(state, makeInput({ actions: whipInput.actions, random: low }))
    const done = rule(cracked.state, makeInput({ stepSeconds: tuning.swingSeconds, random: low }))
    const hit = [...cracked.events, ...done.events].find((event) => event.kind === 'enemy-hit')
    const spread = DEFAULT_GAME_TUNING.enemies.troll[1].randomness.damageTaken
    const scattered = Math.max(1, Math.round(spreadBy(damageAt(0), spread, low)))
    expect(hit).toEqual({
      kind: 'enemy-hit',
      enemyId: 'enemy-7',
      enemyKind: 'troll',
      damage: Math.round(scattered * DEFAULT_GAME_TUNING.critical.enemyDamage.multiplier),
      critical: true,
    })
    expect(done.state.enemies[0]?.health).toBe(TROLL_HEALTH - (hit?.kind === 'enemy-hit' ? hit.damage : 0))
  })

  it('a whip hit that is not critical deals the plain damage and says so', () => {
    const state = makeState({ clods: [], enemies: [makeTroll('enemy-7', 100, 100)] })
    const middle = () => 0.5
    const cracked = rule(state, makeInput({ actions: whipInput.actions, random: middle }))
    const done = rule(cracked.state, makeInput({ stepSeconds: tuning.swingSeconds, random: middle }))
    const hit = [...cracked.events, ...done.events].find((event) => event.kind === 'enemy-hit')
    expect(hit).toMatchObject({ kind: 'enemy-hit', damage: damageAt(0), critical: false })
  })

  it('spreads the damage a troll takes, by the troll randomness', () => {
    const state = makeState({ clods: [], enemies: [makeTroll('enemy-7', 100, 100)] })
    const plainRule = createWhipRule(withoutCriticals(DEFAULT_GAME_TUNING))
    const healthAt = (roll: number): number => {
      const random = () => roll
      const cracked = plainRule(state, makeInput({ actions: whipInput.actions, random }))
      const done = plainRule(cracked.state, makeInput({ stepSeconds: tuning.swingSeconds, random }))
      return done.state.enemies[0]?.health ?? NaN
    }
    const spread = DEFAULT_GAME_TUNING.enemies.troll[1].randomness.damageTaken
    const base = damageAt(0)
    expect(healthAt(0)).toBe(TROLL_HEALTH - Math.round(base * (1 - spread)))
    expect(healthAt(0.999999)).toBe(TROLL_HEALTH - Math.round(base * (1 + spread)))
  })
})

describe('whip against troll levels', () => {
  /** A troll of `level` at (100, 90), in reach of the swing, at its level's max health (or `health`). */
  function levelTroll(level: 1 | 2 | 3, health?: number): Troll {
    const body = DEFAULT_GAME_TUNING.enemies.troll[level]
    return new Troll({
      id: 'enemy-7',
      variant: 'eta-guy',
      level,
      position: { x: 100, y: 90 },
      radius: body.radius,
      health: health ?? body.maxHealth,
      maxHealth: body.maxHealth,      push: { kind: 'none' },
      activity: { kind: 'spamming', clodId: 'clod-1', secondsUntilHit: 0 },
    })
  }

  it('takes the same damage from a swing whatever the level, out of that level health', () => {
    const state = makeState({ clods: [], enemies: [levelTroll(3)] })
    const result = swingOut(state)
    expect(result.state.enemies[0]?.health).toBe(DEFAULT_GAME_TUNING.enemies.troll[3].maxHealth - damageAt(0))
  })

  it('pays the defeat tokens of the troll level it kills', () => {
    const state = makeState({ clods: [], enemies: [levelTroll(2, 1)] })
    const result = swingOut(state)
    expect(result.state.tokens).toBe(DEFAULT_GAME_TUNING.enemies.troll[2].defeatTokens)
    expect(result.events.at(-1)).toEqual({
      kind: 'enemy-defeated',
      enemyId: 'enemy-7',
      enemyKind: 'troll',
      tokensEarned: DEFAULT_GAME_TUNING.enemies.troll[2].defeatTokens,
    })
  })
})

describe('whip and subagents', () => {
  const frenzied = { kind: 'frenzied', remainingSeconds: 6 } as const
  /** Every roll critical, and the first free slot picked. */
  const critical = makeInput({ actions: [{ kind: 'whip', aim: { kind: 'facing' } }], random: () => 0 })
  /** A whole swing with `random` for both of its steps. */
  const swing = (state: GameState, random: RandomSource = () => 0): StepResult => {
    const cracked = rule(state, makeInput({ ...critical, random }))
    const done = rule(cracked.state, makeInput({ stepSeconds: tuning.swingSeconds, random }))
    return { state: done.state, events: withoutSnaps([...cracked.events, ...done.events]) }
  }
  const ids = (result: StepResult) => result.state.subagents.map((subagent) => subagent.id)
  const kinds = (result: StepResult) => withoutSnaps(result.events).map((event) => event.kind)
  /** A subagent in reach of the default player's swing, away from the Clod's seat. */
  const inReach = makeSubagent({ id: 'subagent-1', model: 'sonnet', position: { x: 100, y: 112 } })

  it('spawns subagents beside the Clod on a frenzied hit, which that swing cannot hit', () => {
    const state = makeState({ clods: [makeClod({ tier: 'ultra', frenzy: frenzied })], nextEntityNumber: 5 })
    const result = swing(state)
    // Ultra at whip level 0 averages 0.75, so the lowest roll spawns one.
    expect(ids(result)).toEqual(['subagent-5'])
    expect(result.state.subagents[0]).toMatchObject({ id: 'subagent-5', ownerId: 'clod-1' })
    const spawned = result.state.subagents[0]?.position ?? { x: 0, y: 0 }
    expect(distance(spawned, { x: 100, y: 100 })).toBeCloseTo(DEFAULT_GAME_TUNING.subagents.spawnSideOffset, 6)
    expect(kinds(result)).toEqual([
      'whip-cracked',
      'clod-whipped',
      'subagent-spawned',
    ])
  })

  it('records the spawned subagent on the swing', () => {
    const state = makeState({ clods: [makeClod({ frenzy: frenzied })] })
    const cracked = rule(state, critical)
    const stepped = rule(cracked.state, makeInput({ stepSeconds: tuning.swingSeconds * 0.9, random: () => 0 }))
    expect(stepped.state.subagents).toHaveLength(1)
    expect(stepped.state.player.whip).toMatchObject({ hitIds: ['clod-1', 'subagent-2'] })
  })

  it('hits the spawned subagent with the next swing', () => {
    const state = makeState({ clods: [makeClod({ frenzy: frenzied })] })
    const next = swing(swing(state).state)
    expect(kinds(next)).toContain('subagent-whipped')
  })

  it('spawns nothing from the hit that starts the frenzy', () => {
    const result = swing(makeState({ clods: [makeClod({ motivation: 1 })] }))
    expect(kinds(result)).toContain('clod-frenzy-started')
    expect(result.state.subagents).toEqual([])
  })

  it('spawns on a non-critical hit when the spawn roll is under the chance', () => {
    // Every draw is 0.3: no critical (the chance is below it), and the spawn roll is under 0.375.
    const state = makeState({ clods: [makeClod({ frenzy: frenzied })] })
    const result = swing(state, () => 0.3)
    expect(result.state.subagents).toHaveLength(1)
    expect(kinds(result)).toContain('subagent-spawned')
  })

  it('spawns nothing when the spawn roll misses, even on a critical hit', () => {
    const state = makeState({ clods: [makeClod({ frenzy: frenzied })] })
    const result = swing(state, () => 0.99)
    expect(result.state.subagents).toEqual([])
  })

  it('hits a subagent once per swing, pays for it and leaves it there', () => {
    // Desk 2's Clod is out of reach: only its subagent is hit.
    const owner = makeClod({ id: 'clod-2', deskId: 'desk-2' })
    const own = makeSubagent({ ownerId: 'clod-2', model: 'sonnet', position: { x: 100, y: 112 } })
    let state = rule(makeState({ clods: [owner], subagents: [own] }), whipInput).state
    const events: string[] = []
    while (state.player.whip.kind === 'swinging') {
      const step = rule(state, makeInput())
      events.push(...withoutSnaps(step.events).map((event) => event.kind))
      state = step.state
    }
    expect(events).toEqual(['subagent-whipped'])
    expect(state.tokens).toBe(1)
    expect(state.subagents).toEqual([own])
  })

  it('ignores a subagent whose Clod no longer exists', () => {
    const result = swingOut(makeState({ clods: [], subagents: [inReach] }))
    expect(kinds(result)).toEqual(['whip-cracked'])
  })

  it('does not hit a subagent out of reach', () => {
    const far = makeSubagent({ position: { x: 300, y: 250 } })
    const result = swingOut(makeState({ subagents: [far] }))
    expect(kinds(result)).not.toContain('subagent-whipped')
  })

  it('hits Clods, then enemies, then subagents', () => {
    const state = makeState({
      clods: [makeClod({ motivation: 0.2 })],
      enemies: [makeTroll('enemy-7', 100, 90)],
      subagents: [inReach],
    })
    const result = rule(rule(state, whipInput).state, makeInput({ stepSeconds: tuning.swingSeconds }))
    expect(kinds(result)).toEqual(['clod-whipped', 'enemy-hit', 'subagent-whipped'])
  })

  it('chains a recursive spawn that the same swing cannot hit', () => {
    const owner = makeClod({ id: 'clod-2', deskId: 'desk-2', tier: 'ultra', frenzy: frenzied })
    const parent = makeSubagent({ ownerId: 'clod-2', position: { x: 100, y: 112 } })
    const state = makeState({ clods: [owner], subagents: [parent], recursiveSubagents: true })
    const result = swing(state)
    expect(ids(result)).toEqual(['subagent-1', 'subagent-2'])
    expect(result.state.subagents[1]?.position).toEqual(parent.position)
    expect(kinds(result)).toEqual(['whip-cracked', 'subagent-whipped', 'subagent-spawned'])
  })
})
