import { describe, expect, it } from 'vitest'
import { Clod, GameState, Office, Player } from '../core'
import type { DrawCommand } from './draw-command'
import { buildDrawList } from './draw-list'
import type { HitEffect } from './hit-effect'
import { COLORS, FRENZY_RGB, LOOK } from './palette'
import type { Hover } from './render-config'
import { TEST_CONFIG, makeSubagent, makeState } from './test-fixtures'
import { windLineCommands } from './wind-lines'

const build = (
  state: GameState,
  time: number,
  hits: readonly HitEffect[] = [],
  hover: Hover = { kind: 'none' },
): readonly DrawCommand[] => buildDrawList(state, time, TEST_CONFIG, { showHitboxes: false }, hits, hover, [])

/** The mouse over the first Clod of `state`. */
function overClod(state: GameState): Hover {
  const [clod] = state.clods
  if (clod === undefined) throw new Error('no clod')
  const point = state.office.positionOf(clod)
  if (point === null) throw new Error('no position')
  return { kind: 'at', point }
}

function sprites(commands: readonly DrawCommand[]): string[] {
  return commands.flatMap((command) => (command.kind === 'sprite' ? [command.sprite] : []))
}

function texts(commands: readonly DrawCommand[]): string[] {
  return commands.flatMap((command) => (command.kind === 'text' ? [command.text] : []))
}

describe('buildDrawList', () => {
  it('is deterministic', () => {
    const state = makeState()
    expect(build(state, 1)).toEqual(build(state, 1))
  })

  it('draws the floor first', () => {
    const [first] = build(makeState(), 0)
    expect(first).toMatchObject({ kind: 'rect' })
    expect(build(makeState(), 0)).toContainEqual(
      expect.objectContaining({ kind: 'rect', bounds: { x: 0, y: 0, width: 320, height: 192 } }),
    )
  })

  it('draws a sprite for each entity', () => {
    expect(sprites(build(makeState(), 0))).toEqual(
      expect.arrayContaining(['clod-working', 'troll', 'player-down']),
    )
  })

  it('orders figures back to front by their feet', () => {
    // Clod feet at y=98, troll at 112, player at 132.
    expect(sprites(build(makeState(), 0))).toEqual(['clod-working', 'troll', 'player-down'])
  })

  it('picks Clod sprites and labels from activity', () => {
    const state = new GameState({
      ...makeState(),
      clods: [
        new Clod({
          progressTick: { seconds: 0, share: 0 },
          id: 'clod-1',
          deskId: 'desk-1',
          tier: 'free',
          motivation: 0,
          activity: { kind: 'rate-limited', remainingSeconds: 2.2, position: null },
          frenzy: { kind: 'calm' },
        }),
      ],
    })
    const list = build(state, 0)
    expect(sprites(list)).toContain('clod-rate-limited')
    expect(texts(list)).toContain('3s')
  })

  it('labels rate-limit time in whole seconds rounded up, or tenths below one second', () => {
    const labelFor = (remainingSeconds: number): string[] => {
      const base = makeState()
      const state = new GameState({
        ...base,
        clods: [
          new Clod({
            progressTick: { seconds: 0, share: 0 },
            id: 'clod-1',
            deskId: 'desk-1',
            tier: 'free',
            motivation: 0,
            activity: { kind: 'rate-limited', remainingSeconds, position: null },
            frenzy: { kind: 'calm' },
          }),
        ],
      })
      return texts(build(state, 0))
    }
    expect(labelFor(2.2)).toContain('3s')
    expect(labelFor(1)).toContain('1s')
    expect(labelFor(0.7)).toContain('0.7s')
    expect(labelFor(0.35)).toContain('0.4s')
    expect(labelFor(0.05)).toContain('0.1s')
    expect(labelFor(0.1 * 3)).toContain('0.3s')
    expect(labelFor(0.4)).toContain('0.4s')
    expect(labelFor(0.1)).toContain('0.1s')
  })

  it('skips a Clod whose desk is missing', () => {
    const base = makeState()
    const state = base.withOffice(new Office({ ...base.office, desks: [] }))
    expect(sprites(build(state, 0))).not.toContain('clod-working')
  })

  it('mirrors the side sprite for facing left but not right', () => {
    const base = makeState()
    const flipFor = (facing: 'left' | 'right'): boolean | null => {
      const list = build(base.withPlayer(new Player({ ...base.player, facing })), 0)
      const found = list.find((c) => c.kind === 'sprite' && c.sprite === 'player-side')
      return found !== undefined && found.kind === 'sprite' ? found.flipX : null
    }
    expect(flipFor('left')).toBe(true)
    expect(flipFor('right')).toBe(false)
  })

  it('draws the whip only while swinging, as a rope or as the old sweep', () => {
    const base = makeState()
    const swing = new Player({
      ...base.player,
      whip: { kind: 'swinging', aimAngle: 0, startAngle: -0.4, arcWidth: 1.6, direction: 1, range: 50, progress: 0.3, hitIds: [] },
    })
    const lines = (list: readonly DrawCommand[]) => list.filter((c) => c.kind === 'line').length
    const idle = build(base, 0)
    const rope = build(base.withPlayer(swing).withWhipLab({ ...base.whipLab, look: 'rope' }), 0)
    const sweep = build(base.withPlayer(swing).withWhipLab({ ...base.whipLab, look: 'sweep' }), 0)
    expect(idle.some((c) => c.kind === 'wedge')).toBe(false)
    expect(lines(rope)).toBeGreaterThan(lines(idle) + 10)
    expect(rope.some((c) => c.kind === 'wedge')).toBe(false)
    expect(sweep.some((c) => c.kind === 'wedge')).toBe(true)
  })

  it('scales the motivation bar with motivation', () => {
    const bars = build(makeState(), 0).flatMap((c) =>
      c.kind === 'rect' && c.color === '#ffcc33' ? [c.bounds.width] : [],
    )
    expect(bars).toEqual([14])
  })

  it('widens the motivation bar with the tier capacity, Ultra twice Free, and keeps it centred', () => {
    const base = makeState()
    const ultra = base.withClods(base.clods.map((clod) => clod.upgradedTo('ultra')))
    const backs = build(ultra, 0).flatMap((c) =>
      c.kind === 'rect' && c.color === COLORS.barBack ? [c.bounds] : [],
    )
    const bar = backs.find((bounds) => bounds.x + bounds.width / 2 === 96)
    expect(bar?.width).toBe(LOOK.barWidth * 2)
  })

  it('marks spamming enemies', () => {
    const base = makeState()
    const state = base.withEnemies(base.enemies.map((troll) => troll.startSpamming('clod-1')))
    expect(texts(build(state, 0))).toContain('@#!?')
  })

  it('draws a troll health bar from health over max', () => {
    const base = makeState()
    const state = base.withEnemies(base.enemies.map((troll) => troll.damaged(2)))
    const widths = build(state, 0).flatMap((c) =>
      c.kind === 'rect' && c.color === '#ff5e5e' ? [c.bounds.width] : [],
    )
    expect(widths).toEqual([8])
  })

  it('shows a Clod tooltip only under the mouse, however near the player is', () => {
    const state = makeState()
    expect(texts(build(state, 0))).not.toContain('Clod (Free)')
    const hovered = texts(build(state, 0, [], overClod(state)))
    expect(hovered).toEqual(expect.arrayContaining(['Clod (Free)', 'working, 50/100']))
    const away = texts(build(state, 0, [], { kind: 'at', point: { x: 5, y: 5 } }))
    expect(away).not.toContain('Clod (Free)')
  })

  it('hides a troll name when the player is far', () => {
    const base = makeState()
    const far = base.withPlayer(new Player({ ...base.player, position: { x: 300, y: 180 } }))
    expect(texts(build(far, 0))).not.toContain('ETA?? guy')
  })

  it('shows a troll variant name when the player is close', () => {
    const base = makeState()
    const state = base.withPlayer(new Player({ ...base.player, position: { x: 190, y: 120 } }))
    expect(texts(build(state, 0))).toContain('ETA?? guy')
  })

  it('names the drum kit only when the player is close to it', () => {
    const base = makeState()
    // The drum kit is at x 260..308, y 140..172.
    const near = base.withPlayer(new Player({ ...base.player, position: { x: 240, y: 156 } }))
    expect(texts(build(near, 0))).toContain('Drum kit')
    const far = base.withPlayer(new Player({ ...base.player, position: { x: 40, y: 156 } }))
    expect(texts(build(far, 0))).not.toContain('Drum kit')
  })

  it('draws the TV percent and ghost desks, but not the token count', () => {
    const base = makeState()
    const state = new GameState({
      ...base,
      tokens: 1234,
      office: new Office({
        ...base.office,
        deskSpots: [{ id: 'spot-2', bounds: { x: 150, y: 100, width: 64, height: 32 }, seat: { x: 180, y: 140 }, gate: { kind: 'none' } }],
      }),
    })
    const list = build(state, 0)
    expect(texts(list)).toContain('0%')
    expect(texts(list)).not.toContain('1234')
    expect(list).toContainEqual(expect.objectContaining({ color: 'rgba(255, 255, 255, 0.06)' }))
  })

  it('highlights the nearest interactable only when in range', () => {
    const base = makeState()
    const color = '#fff27a'
    const has = (state: GameState): boolean => build(state, 0).some((c) => c.kind === 'rect' && c.color === color)
    expect(has(base.withPlayer(new Player({ ...base.player, position: { x: 96, y: 75 } })))).toBe(true)
    expect(has(base.withPlayer(new Player({ ...base.player, position: { x: 10, y: 180 } })))).toBe(false)
  })
})

describe('buildDrawList hit effects', () => {
  const state = makeState()
  const clodHit = (): HitEffect => ({
    enemyId: 'enemy-1',
    target: { kind: 'clod', clodId: 'clod-1' },
    direction: { x: 1, y: 0 },
    startedAt: 0,
  })
  const MID = LOOK.hitEffectSeconds / 2
  const trollLunge = (): HitEffect => ({ ...clodHit(), enemyId: 'enemy-1' })
  /** Troll sprite bounds, in draw order. */
  const trollBounds = (list: readonly DrawCommand[]) =>
    list.flatMap((c) => (c.kind === 'sprite' && c.sprite === 'troll' ? [c.bounds] : []))
  /** Clod sprite x values, rounded to thousandths, in draw order. */
  const clodX = (list: readonly DrawCommand[]) =>
    list.flatMap((c) => (c.kind === 'sprite' && c.sprite === 'clod-working' ? [Math.round(c.bounds.x * 1000) / 1000] : []))
  const flashes = (list: readonly DrawCommand[]) =>
    list.flatMap((c) => (c.kind === 'circle' && c.color.startsWith('rgba(255, 40, 40,') ? [c.color] : []))

  it('moves the troll body and its shadow during a lunge', () => {
    const still = build(state, MID)
    const lunged = build(state, MID, [trollLunge()])
    expect(trollBounds(lunged)).toEqual(
      trollBounds(still).map((bounds) => ({ ...bounds, x: bounds.x + LOOK.hitLungeDistance })),
    )
    const shadowCentres = (list: readonly DrawCommand[]) =>
      list.flatMap((c) => (c.kind === 'circle' && c.color === COLORS.shadow && c.center.x > 190 ? [c.center.x] : []))
    expect(shadowCentres(lunged)).toEqual(shadowCentres(still).map((x) => x + LOOK.hitLungeDistance))
  })

  it('leaves the troll where it is once the lunge is over', () => {
    expect(trollBounds(build(state, LOOK.hitEffectSeconds, [clodHit()]))).toEqual(trollBounds(build(state, LOOK.hitEffectSeconds)))
  })

  it('does not move the troll label or health bar', () => {
    const spamming = new GameState({
      ...state,
      enemies: state.enemies.map((troll) => troll.startSpamming('clod-1')),
    })
    const labelAt = (list: readonly DrawCommand[]) =>
      list.flatMap((c) => (c.kind === 'text' && c.text === '@#!?' ? [c.position] : []))
    const barsAt = (list: readonly DrawCommand[]) =>
      list.flatMap((c) => (c.kind === 'rect' && c.color === COLORS.enemyBar ? [c.bounds] : []))
    const hit = [trollLunge()]
    expect(labelAt(build(spamming, MID, hit))).toEqual(labelAt(build(spamming, MID)))
    expect(barsAt(build(spamming, MID, hit))).toEqual(barsAt(build(spamming, MID)))
  })

  it('shakes the hit Clod sprite during its effect', () => {
    // Progress 0.25: the shake is at its trough, 2 * -1 * 0.75 = -1.5 units.
    const still = build(state, 0.0625)
    const shaken = build(state, 0.0625, [clodHit()])
    expect(clodX(shaken)).toEqual(clodX(still).map((x) => Math.round((x - 1.5) * 1000) / 1000))
  })

  it('leaves the Clod still once the shake is over', () => {
    expect(clodX(build(state, LOOK.hitEffectSeconds, [clodHit()]))).toEqual(clodX(build(state, LOOK.hitEffectSeconds)))
  })

  it('flashes the hit Clod during its effect and not after it', () => {
    expect(flashes(build(state, MID, [clodHit()]))).toEqual(['rgba(255, 40, 40, 0.300)'])
    expect(flashes(build(state, LOOK.hitEffectSeconds, [clodHit()]))).toEqual([])
    expect(flashes(build(state, MID))).toEqual([])
  })

  it('draws the flash under the Clod motivation bar', () => {
    const list = build(state, MID, [clodHit()])
    const flashIndex = list.findIndex((c) => c.kind === 'circle' && c.color.startsWith('rgba(255, 40, 40,'))
    // The Clod's motivation fill (0.5 is the middle tier).
    const barIndex = list.findIndex((c) => c.kind === 'rect' && c.color === COLORS.barMid)
    expect(flashIndex).toBeGreaterThanOrEqual(0)
    expect(flashIndex).toBeLessThan(barIndex)
  })
})

describe('buildDrawList frenzy', () => {
  const state = makeState()
  const frenziedState = new GameState({
    ...state,
    clods: state.clods.map((clod) => clod.startFrenzy(6)),
  })
  const MID = LOOK.hitEffectSeconds / 2
  const clodHit = (): HitEffect => ({
    enemyId: 'enemy-1',
    target: { kind: 'clod', clodId: 'clod-1' },
    direction: { x: 1, y: 0 },
    startedAt: 0,
  })
  /** Clod sprite x values in draw order. */
  const clodX = (list: readonly DrawCommand[]) =>
    list.flatMap((c) => (c.kind === 'sprite' && c.sprite === 'clod-working' ? [c.bounds.x] : []))
  const halos = (list: readonly DrawCommand[]) =>
    list.flatMap((c) => (c.kind === 'circle' && c.color.startsWith(`rgba(${FRENZY_RGB.r}, `) ? [c] : []))

  it('draws a halo only while frenzied', () => {
    expect(halos(build(state, 0))).toEqual([])
    expect(halos(build(frenziedState, 0))).toHaveLength(state.clods.length)
  })

  it('draws the halo under the Clod sprite', () => {
    const list = build(frenziedState, 0)
    const haloIndex = list.findIndex((c) => c.kind === 'circle' && c.color.startsWith(`rgba(${FRENZY_RGB.r}, `))
    const spriteIndex = list.findIndex((c) => c.kind === 'sprite' && c.sprite === 'clod-working')
    expect(haloIndex).toBeGreaterThanOrEqual(0)
    expect(haloIndex).toBeLessThan(spriteIndex)
  })

  it('shakes the frenzied Clod sprite', () => {
    expect(clodX(build(frenziedState, 0.3))).not.toEqual(clodX(build(state, 0.3)))
  })

  it('adds the frenzy shake to the hit shake', () => {
    const frenziedHit = build(frenziedState, MID, [clodHit()])
    const frenziedOnly = build(frenziedState, MID)
    const hitOnly = build(state, MID, [clodHit()])
    const still = build(state, MID)
    const hitShift = clodX(hitOnly).map((x, index) => x - (clodX(still)[index] ?? 0))
    const frenzyShift = clodX(frenziedOnly).map((x, index) => x - (clodX(still)[index] ?? 0))
    const combined = clodX(frenziedHit).map((x, index) => x - (clodX(still)[index] ?? 0))
    combined.forEach((shift, index) => {
      expect(shift).toBeCloseTo((hitShift[index] ?? 0) + (frenzyShift[index] ?? 0), 9)
    })
  })

  it('leaves the frenzy shake off while cooling down', () => {
    const cooling = new GameState({ ...state, clods: state.clods.map((clod) => clod.startFrenzy(6).endFrenzy(3)) })
    expect(clodX(build(cooling, 0.3))).toEqual(clodX(build(state, 0.3)))
  })
})

describe('buildDrawList wind lines', () => {
  it('draws them under the player sprite', () => {
    const base = makeState()
    const state = base.withPlayer(
      base.player
        .movedTo(base.player.position, 'right', 'walking')
        .withSpeedBoost({ kind: 'boosted', stacks: 3, multiplier: 1.5, secondsLeft: 1 }),
    )
    const commands = build(state, 0.1)
    const [first] = windLineCommands(state.player, 0.1)
    const wind = commands.findIndex((command) => JSON.stringify(command) === JSON.stringify(first))
    const sprite = commands.findIndex(
      (command) => command.kind === 'sprite' && command.sprite === 'player-side',
    )
    expect(wind).toBeGreaterThanOrEqual(0)
    expect(wind).toBeLessThan(sprite)
  })
})

describe('subagents', () => {
  it('draws them among the other figures, back to front', () => {
    const state = makeState().withSubagents([makeSubagent({ model: 'fable', position: { x: 150, y: 100 } })])
    const commands = build(state, 0)
    const order = commands.flatMap((command) => (command.kind === 'sprite' ? [command.sprite] : []))
    // Clod feet at y=98, troll at 112, Fable at 120, player at 132.
    expect(order).toEqual(['clod-working', 'troll', 'subagent-fable', 'player-down'])
  })

  it('lists them in the tooltip of a hovered Clod', () => {
    const state = makeState().withSubagents([makeSubagent()])
    expect(texts(build(state, 0, [], overClod(state)))).toContain('H 1/1')
  })
})
