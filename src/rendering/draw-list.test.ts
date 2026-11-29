import { describe, expect, it } from 'vitest'
import { Clod, GameState, Office, Player, PortProgress, startTutorial } from '../core'
import type { DrawCommand } from './draw-command'
import { buildDrawList } from './draw-list'
import { CLOD_HIT_SECONDS } from './hit-effect'
import type { HitEffect } from './hit-effect'
import { COLORS, FRENZY, HIT_TINT_COLOR, LOOK } from './palette'
import { TEST_CONFIG, makeSubagent, makeState } from './test-fixtures'
import { whipCommands } from './whip-commands'
import { windLineCommands } from './wind-lines'

const build = (
  state: GameState,
  time: number,
  hits: readonly HitEffect[] = [],
): readonly DrawCommand[] => buildDrawList(state, time, TEST_CONFIG, { showHitboxes: false }, hits, [])

/** Sprites of the game's own figures, leaving out the apartment, its furniture and Jayson. */
const FIGURE_SPRITE = /^(clod|troll|maestro|subagent|dmca)/

/** Animation ids of the figures' sprites, back to front: the frame number is left out. */
function sprites(commands: readonly DrawCommand[]): string[] {
  return commands.flatMap((command) =>
    command.kind === 'sprite' && FIGURE_SPRITE.test(command.sprite) ? [command.sprite.replace(/-\d+$/, '')] : [],
  )
}

/** Whether `command` draws a frame of the animation `id` (e.g. 'clod-working-2' for 'clod-working'). */
function isFrameOf(command: DrawCommand, id: string): boolean {
  return command.kind === 'sprite' && command.sprite.replace(/-\d+$/, '') === id
}

function texts(commands: readonly DrawCommand[]): string[] {
  return commands.flatMap((command) => {
    if (command.kind === 'text') return [command.text]
    if (command.kind === 'tooltip') return [command.lines.title, ...command.lines.subtitles]
    return []
  })
}

describe('buildDrawList', () => {
  it('is deterministic', () => {
    const state = makeState()
    expect(build(state, 1)).toEqual(build(state, 1))
  })

  it('marks a Clod with an up arrow only once its upgrade is unlocked and affordable', () => {
    const arrow = expect.objectContaining({ kind: 'rect', color: COLORS.upgradeArrow })
    const base = makeState()
    const progress = new PortProgress({
      stage: 'it-runs',
      completion: 0,
      completedStages: ['it-boots'],
    })
    const ready = base.withProgress(progress).earn(1_000_000)
    expect(build(base, 0)).not.toContainEqual(arrow)
    expect(build(base.earn(1_000_000), 0)).not.toContainEqual(arrow)
    expect(build(ready, 0)).toContainEqual(arrow)
    expect(build(ready.withTutorial(startTutorial([])), 0)).not.toContainEqual(arrow)
    expect(build(ready.withTutorial(startTutorial(['upgrade-clod'])), 0)).toContainEqual(arrow)
  })

  it('draws the apartment floor first and covers the rooms outside the office', () => {
    const [first] = build(makeState(), 0)
    expect(first).toMatchObject({ kind: 'sprite-part', sprite: 'floor-sand' })
    const state = makeState()
    const area = { ...state.office, lockedRooms: [{ x: 0, y: 0, width: 600, height: 112 }] }
    const locked = state.withOffice(state.office.withLevel(1, area, [], []))
    expect(build(locked, 0)).toContainEqual(
      expect.objectContaining({ kind: 'rect', color: 'rgba(26, 16, 35, 0.7)' }),
    )
    expect(build(state, 0)).not.toContainEqual(
      expect.objectContaining({ kind: 'rect', color: 'rgba(26, 16, 35, 0.7)' }),
    )
  })

  it('draws each desk with the desk sprite filling its bounds', () => {
    const list = build(makeState(), 0)
    expect(list).toContainEqual(
      expect.objectContaining({ kind: 'sprite', bounds: { x: 64, y: 32, width: 64, height: 32 } }),
    )
    const desks = list.flatMap((c) => (c.kind === 'sprite' && c.sprite.startsWith('work-desk-') ? [c] : []))
    expect(desks).toHaveLength(1)
  })

  it('draws Jayson among the figures and the Maestro over him', () => {
    const list = build(makeState(), 0)
    const jayson = list.findIndex((c) => c.kind === 'sprite' && c.sprite.startsWith('jayson-idle-'))
    const player = list.findIndex((c) => isFrameOf(c, 'maestro-down-idle'))
    expect(jayson).toBeGreaterThanOrEqual(0)
    expect(player).toBeGreaterThan(jayson)
  })

  it("draws Jayson over his bounds in the office, and no Maestro's desk", () => {
    const list = build(makeState(), 0)
    expect(list).toContainEqual(
      expect.objectContaining({ kind: 'sprite', sprite: 'jayson-idle-0', bounds: { x: 250, y: 40, width: 32, height: 32 } }),
    )
    expect(list.some((c) => c.kind === 'sprite' && c.sprite.startsWith('maestro-desk'))).toBe(false)
  })

  it('draws a sprite for each entity', () => {
    expect(sprites(build(makeState(), 0))).toEqual(
      expect.arrayContaining(['clod-working', 'troll-walk', 'maestro-down-idle']),
    )
  })

  it('orders figures back to front by their feet', () => {
    // Clod feet at y=96, troll at 112, player at 132.
    expect(sprites(build(makeState(), 0))).toEqual(['clod-working', 'troll-walk', 'maestro-down-idle'])
  })

  it('draws the Maestro over a Clod whose feet are lower on screen', () => {
    const base = makeState()
    const low = base.withClods([
      new Clod({
        id: 'clod-1',
        deskId: 'desk-1',
        tier: 'free',
        motivation: 0,
        activity: { kind: 'fleeing', position: { x: 100, y: 200 }, heading: 0, secondsUntilTurn: 1 },
        frenzy: { kind: 'calm' },
      }),
    ])
    const list = build(low, 0)
    const clod = list.findIndex((c) => isFrameOf(c, 'clod-fleeing'))
    const player = list.findIndex((c) => isFrameOf(c, 'maestro-down-idle'))
    expect(clod).toBeGreaterThanOrEqual(0)
    expect(player).toBeGreaterThan(clod)
  })

  it('draws the whip over every Clod label', () => {
    const initial = makeState()
    const base = initial.withClods([
      new Clod({
        id: 'clod-1',
        deskId: 'desk-1',
        tier: 'free',
        motivation: 0,
        activity: { kind: 'fleeing', position: { x: 150, y: 150 }, heading: 0, secondsUntilTurn: 1 },
        frenzy: { kind: 'calm' },
      }),
    ])
    const swinging = new Player({
      position: { x: 100, y: 120 },
      radius: 12,
      facing: 'down',
      motion: 'still',
      whip: {
        kind: 'swinging',
        aimAngle: 0,
        startAngle: -0.8,
        arcWidth: 1.6,
        direction: 1,
        range: 56,
        progress: 0.25,
        hitIds: [],
      },
      whipLevel: 0,
      repel: { kind: 'none' },
      speedBoost: { kind: 'none' },
      repelCooldownSeconds: 0,
    })
    const state = base.withPlayer(swinging)
    const whip = whipCommands(swinging, state.whipLab.look, TEST_CONFIG.whip)
    const [firstWhip] = whip
    if (firstWhip === undefined) throw new Error('no whip commands')
    const list = build(state, 0)
    const whipAt = list.findIndex((c) => JSON.stringify(c) === JSON.stringify(firstWhip))
    const labelAt = list.findIndex((c) => c.kind === 'text' && c.text === '!!')
    expect(labelAt).toBeGreaterThanOrEqual(0)
    expect(whipAt).toBeGreaterThan(labelAt)
  })

  it('animates the player walking and turns him furious while an enemy pushes him', () => {
    const base = makeState()
    const walking = base.withPlayer(base.player.movedTo(base.player.position, 'up', 'walking'))
    expect(sprites(build(walking, 0))).toContain('maestro-up-walk')
    const pushed = base.withPlayer(base.player.withRepel({ kind: 'pushed', from: { x: 0, y: 0 }, distance: 40 }))
    expect(sprites(build(pushed, 0))).toContain('maestro-angry')
  })

  it('runs a fleeing Clod the way it heads', () => {
    const base = makeState()
    const fleeing = (heading: number): GameState =>
      base.withClods([
        new Clod({
          id: 'clod-1',
          deskId: 'desk-1',
          tier: 'free',
          motivation: 0,
          activity: { kind: 'fleeing', position: { x: 150, y: 150 }, heading, secondsUntilTurn: 1 },
          frenzy: { kind: 'calm' },
        }),
      ])
    const flipOf = (state: GameState): boolean | null => {
      const found = build(state, 0).find((c) => isFrameOf(c, 'clod-fleeing'))
      return found !== undefined && found.kind === 'sprite' ? found.flipX : null
    }
    expect(flipOf(fleeing(0))).toBe(false)
    expect(flipOf(fleeing(Math.PI))).toBe(true)
  })

  it('shows a whipped Clod right after a whip hit on it, and working again later', () => {
    const state = makeState()
    const impact = {
      at: { x: 96, y: 80 },
      direction: { x: 1, y: 0 },
      target: { kind: 'clod', clodId: 'clod-1' },
      weight: 'light',
      startedAt: 0,
    } as const
    const at = (time: number): string[] =>
      sprites(buildDrawList(state, time, TEST_CONFIG, { showHitboxes: false }, [], [impact]))
    expect(at(0.1)).toContain('clod-whipped')
    expect(at(CLOD_HIT_SECONDS + 0.01)).toContain('clod-working')
  })

  it('plays the whipped animation once from the hit, holding the first frame for 0.3 s', () => {
    const state = makeState()
    const impact = {
      at: { x: 96, y: 80 },
      direction: { x: 1, y: 0 },
      target: { kind: 'clod', clodId: 'clod-1' },
      weight: 'light',
      startedAt: 5,
    } as const
    const frameAt = (age: number): string[] =>
      buildDrawList(state, 5 + age, TEST_CONFIG, { showHitboxes: false }, [], [impact]).flatMap((c) =>
        c.kind === 'sprite' && c.sprite.startsWith('clod-whipped') ? [c.sprite] : [],
      )
    expect([0, 0.15, 0.29, 0.35, 0.45, 0.55].map(frameAt)).toEqual(
      [0, 0, 0, 1, 2, 3].map((frame) => [`clod-whipped-${frame}`]),
    )
  })

  it('picks Clod sprites and labels from activity', () => {
    const state = new GameState({
      ...makeState(),
      clods: [
        new Clod({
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
      const found = list.find((c) => isFrameOf(c, 'maestro-side-idle'))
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

  it('names Jayson only when the player is close to him', () => {
    const base = makeState()
    // Jayson is at x 250..282, y 40..72.
    const near = base.withPlayer(new Player({ ...base.player, position: { x: 230, y: 56 } }))
    expect(texts(build(near, 0))).toContain('Jayson')
    const far = base.withPlayer(new Player({ ...base.player, position: { x: 40, y: 56 } }))
    expect(texts(build(far, 0))).not.toContain('Jayson')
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
    list.flatMap((c) => (c.kind === 'sprite' && c.sprite.startsWith('troll-') ? [c.bounds] : []))
  /** Clod sprite x values (any animation: a hit shows the whipped one), rounded to thousandths, in draw order. */
  const clodX = (list: readonly DrawCommand[]) =>
    list.flatMap((c) => (c.kind === 'sprite' && c.sprite.startsWith('clod-') ? [Math.round(c.bounds.x * 1000) / 1000] : []))
  const flashes = (list: readonly DrawCommand[]) =>
    list.flatMap((c) => (c.kind === 'sprite-tint' && c.color === HIT_TINT_COLOR ? [c.alpha] : []))

  it('moves the troll body and its shadow during a lunge', () => {
    const still = build(state, MID)
    const lunged = build(state, MID, [trollLunge()])
    expect(trollBounds(lunged)).toEqual(
      trollBounds(still).map((bounds) => ({ ...bounds, x: bounds.x + LOOK.hitLungeDistance })),
    )
    // The troll's shadow only: Jayson's, to the right (x 266), does not move.
    const shadowCentres = (list: readonly DrawCommand[]) =>
      list.flatMap((c) =>
        c.kind === 'circle' && c.color === COLORS.shadow && c.center.x > 190 && c.center.x < 250 ? [c.center.x] : [],
      )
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
    // The peak of the first swing, a quarter of a cycle in, already decayed a little.
    const quarter = 1 / (4 * LOOK.hitShakeCycles)
    const time = CLOD_HIT_SECONDS * quarter
    const still = clodX(build(state, time))
    const shaken = clodX(build(state, time, [clodHit()]))
    expect(shaken).toHaveLength(still.length)
    shaken.forEach((x, index) => {
      expect(x - (still[index] ?? 0)).toBeCloseTo(LOOK.hitShakeDistance * (1 - quarter), 2)
    })
  })

  it('leaves the Clod still once the shake is over', () => {
    expect(clodX(build(state, CLOD_HIT_SECONDS, [clodHit()]))).toEqual(clodX(build(state, CLOD_HIT_SECONDS)))
  })

  it('reddens the hit Clod during its effect and not after it', () => {
    expect(flashes(build(state, CLOD_HIT_SECONDS / 2, [clodHit()]))).toEqual([LOOK.hitFlashAlpha / 2])
    expect(flashes(build(state, CLOD_HIT_SECONDS, [clodHit()]))).toEqual([])
    expect(flashes(build(state, MID))).toEqual([])
  })

  it('lays the red over the shape of the Clod sprite', () => {
    const list = build(state, MID, [clodHit()])
    const spriteIndex = list.findIndex((c) => c.kind === 'sprite' && c.sprite.startsWith('clod-'))
    const sprite = list[spriteIndex]
    if (sprite?.kind !== 'sprite') throw new Error('no Clod sprite')
    const { bounds, flipX } = sprite
    expect(list[spriteIndex + 1]).toMatchObject({ kind: 'sprite-tint', sprite: sprite.sprite, bounds, flipX })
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
    list.flatMap((c) => (c.kind === 'sprite' && c.sprite.startsWith('clod-') ? [c.bounds.x] : []))
  const tintColors = (list: readonly DrawCommand[]) =>
    list.flatMap((c) => (c.kind === 'sprite-tint' ? [c.color] : []))

  it('colours the Clod only while frenzied', () => {
    expect(tintColors(build(state, 0.3))).toEqual([])
    expect(tintColors(build(frenziedState, 0.3))).toEqual([FRENZY.pink, FRENZY.blue])
  })

  it('draws no halo', () => {
    const circles = (list: readonly DrawCommand[]) => list.filter((c) => c.kind === 'circle')
    expect(circles(build(frenziedState, 0))).toHaveLength(circles(build(state, 0)).length)
  })

  it('lays the hit red over the frenzy colours', () => {
    expect(tintColors(build(frenziedState, MID, [clodHit()])).at(-1)).toBe(HIT_TINT_COLOR)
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
      (command) => isFrameOf(command, 'maestro-side-walk'),
    )
    expect(wind).toBeGreaterThanOrEqual(0)
    expect(wind).toBeLessThan(sprite)
  })
})

describe('subagents', () => {
  it('draws them among the other figures, back to front', () => {
    const state = makeState().withSubagents([makeSubagent({ model: 'fable', position: { x: 150, y: 100 } })])
    const order = sprites(build(state, 0))
    // Clod feet at y=96, troll at 112, Fable at 120, player at 132.
    expect(order).toEqual(['clod-working', 'troll-walk', 'subagent-fable', 'maestro-down-idle'])
  })
})
