import { describe, expect, it } from 'vitest'
import { EMPTY_HOUSE } from '../house/house'
import { DEFAULT_WHIP_LAB } from './whip-lab'
import { TUTORIAL_OFF } from './tutorial'
import { Clod } from './clod'
import { EMPTY_SWARM_BAG, GameState, type GameStateData } from './game-state'
import { Office } from './office'
import { Player } from './player'
import { PortProgress } from './progress'
import { Shop } from './shop'
import { Troll } from './troll'

const clod1 = new Clod({
  id: 'clod-1',
  deskId: 'desk-1',
  tier: 'free',
  motivation: 0.5,
  activity: { kind: 'working' },
  frenzy: { kind: 'calm' },
})
const clod2 = new Clod({
  id: 'clod-2',
  deskId: 'desk-2',
  tier: 'pro',
  motivation: 0.8,
  activity: { kind: 'working' },
  frenzy: { kind: 'calm' },
})

function makeTroll(id: 'enemy-1' | 'enemy-2', clodId: 'clod-1' | 'clod-2'): Troll {
  return new Troll({
    id,
    variant: 'eta-guy', level: 1,
    position: { x: 0, y: 0 },
    radius: 10,
    health: 3,
    maxHealth: 3,    push: { kind: 'none' },
    activity: { kind: 'spamming', clodId, secondsUntilHit: 0 },
  })
}

function makeState(overrides: Partial<GameStateData> = {}): GameState {
  return new GameState({
    office: new Office({
      level: 1,
      bounds: { x: 0, y: 0, width: 400, height: 300 },
      lockedRooms: [],
      house: EMPTY_HOUSE,
      entrances: [{ at: { x: 200, y: 290 }, area: { x: 0, y: 0, width: 400, height: 300 } }],
      trollEntrances: [{ at: { x: 200, y: 290 }, area: { x: 0, y: 0, width: 400, height: 300 } }],
      desks: [
        { id: 'desk-1', bounds: { x: 0, y: 0, width: 32, height: 32 }, seat: { x: 16, y: 16 } },
        { id: 'desk-2', bounds: { x: 100, y: 0, width: 32, height: 32 }, seat: { x: 116, y: 16 } },
      ],
      deskSpots: [],
      tv: { bounds: { x: 300, y: 20, width: 40, height: 20 } },
      jayson: { bounds: { x: 330, y: 80, width: 32, height: 32 } },
      drumKit: { bounds: { x: 330, y: 200, width: 48, height: 32 } },
    }),
    player: new Player({
      position: { x: 50, y: 50 },
      radius: 10,
      facing: 'down',
      motion: 'still',
      whip: { kind: 'ready' },
      whipLevel: 0,
      repel: { kind: 'none' },
      speedBoost: { kind: 'none' },
      repelCooldownSeconds: 0,
    }),
    clods: [clod1, clod2],
    enemies: [],
    trollSchedule: { secondsUntilNext: 30, swarm: EMPTY_SWARM_BAG },
    dmcaSchedule: { secondsUntilNext: 30 },
    subagents: [],
    officeTick: { seconds: 0, share: 0 },
    recursiveSubagents: false,
    whipLab: DEFAULT_WHIP_LAB,
    tutorial: TUTORIAL_OFF,
    tokens: 10,
    tokenRemainder: 0,
    shop: new Shop({
      clodPrice: 20,
      deskPrice: 30,
      tierUpgradePrices: { free: 40, pro: 80, max: 160, ultra: 1600, mythical: 16000 },
      officeUpgrade: { kind: 'locked' },
      whipUpgrade: { kind: 'available', price: 40, unlocks: 'none' },
      unlockedOfficeLevel: 1,
    }),
    progress: new PortProgress({ stage: 'it-boots', completion: 0, completedStages: [] }),
    nextEntityNumber: 3,
    ...overrides,
  })
}

describe('GameState lookups', () => {
  it('finds a Clod by id, or null when there is none', () => {
    const state = makeState()
    expect(state.clodById('clod-2')).toBe(clod2)
    expect(state.clodById('clod-9')).toBeNull()
  })

  it('finds a troll by id, or null when it is not in the office', () => {
    const troll = makeTroll('enemy-1', 'clod-1')
    const state = makeState({ enemies: [troll] })
    expect(state.enemyById('enemy-1')).toBe(troll)
    expect(state.enemyById('enemy-2')).toBeNull()
  })

  it('lists the Clods that enemies already spam or walk to', () => {
    const state = makeState({ enemies: [makeTroll('enemy-1', 'clod-2')] })
    expect(state.claimedClodIds()).toEqual(new Set(['clod-2']))
    expect(makeState().claimedClodIds().size).toBe(0)
  })
})

describe('GameState Clod changes', () => {
  it('replaces the Clod with the same id and keeps the others in order', () => {
    const changed = clod1.withMotivation(0.1)
    const next = makeState().withClod(changed)
    expect(next.clods).toEqual([changed, clod2])
    expect(next.clods[0]).toBe(changed)
    expect(next.clods[1]).toBe(clod2)
  })

  it('leaves the Clods alone when no Clod has that id', () => {
    const stranger = new Clod({
      id: 'clod-9',
      deskId: 'desk-1',
      tier: 'free',
      motivation: 1,
      activity: { kind: 'working' },
      frenzy: { kind: 'calm' },
    })
    expect(makeState().withClod(stranger).clods).toEqual([clod1, clod2])
  })

  it('sets all the Clods', () => {
    const next = makeState().withClods([clod2])
    expect(next.clods).toEqual([clod2])
  })

  it('adds a Clod after the others and consumes one entity number', () => {
    const added = new Clod({
      id: 'clod-3',
      deskId: 'desk-1',
      tier: 'free',
      motivation: 0.6,
      activity: { kind: 'working' },
      frenzy: { kind: 'calm' },
    })
    const next = makeState().addClod(added)
    expect(next.clods).toEqual([clod1, clod2, added])
    expect(next.nextEntityNumber).toBe(4)
  })
})

describe('GameState DMCA schedule', () => {
  it('sets the DMCA schedule and keeps the troll schedule', () => {
    const state = makeState()
    const next = state.withDmcaSchedule({ secondsUntilNext: 5 })
    expect(next.dmcaSchedule).toEqual({ secondsUntilNext: 5 })
    expect(next.trollSchedule).toBe(state.trollSchedule)
    expect(state.dmcaSchedule).toEqual({ secondsUntilNext: 30 })
  })
})

describe('GameState troll changes', () => {
  const troll1 = makeTroll('enemy-1', 'clod-1')
  const troll2 = makeTroll('enemy-2', 'clod-2')

  it('replaces the troll with the same id and keeps the others', () => {
    const hurt = troll1.damaged(1)
    const next = makeState({ enemies: [troll1, troll2] }).withEnemy(hurt)
    expect(next.enemies).toEqual([hurt, troll2])
  })

  it('sets all the enemies', () => {
    expect(makeState({ enemies: [troll1] }).withEnemies([troll2]).enemies).toEqual([troll2])
  })

  it('adds a troll after the others and consumes one entity number', () => {
    const next = makeState({ enemies: [troll1] }).addEnemy(troll2)
    expect(next.enemies).toEqual([troll1, troll2])
    expect(next.nextEntityNumber).toBe(4)
  })

  it('removes a troll and leaves its Clod as it is', () => {
    const state = makeState({ enemies: [troll1, troll2] })
    const next = state.withoutEnemy('enemy-1')
    expect(next.enemies).toEqual([troll2])
    expect(next.clods).toBe(state.clods)
  })
})

describe('GameState tokens and entity numbers', () => {
  it('pays a price out of the tokens', () => {
    expect(makeState().pay(4).tokens).toBe(6)
  })

  it('earns tokens on top of the tokens it has', () => {
    expect(makeState().earn(5).tokens).toBe(15)
  })

  it('uses up entity numbers', () => {
    expect(makeState().consumeEntityNumbers(2).nextEntityNumber).toBe(5)
  })

  it('starts with no token remainder and keeps the one it is given', () => {
    expect(makeState().tokenRemainder).toBe(0)
    expect(makeState().withTokenRemainder(0.25).tokenRemainder).toBe(0.25)
  })

  it('keeps the token remainder through other changes', () => {
    const state = makeState().withTokenRemainder(0.25)
    expect(state.pay(1).tokenRemainder).toBe(0.25)
    expect(state.earn(1).tokenRemainder).toBe(0.25)
    expect(state.withClods([]).tokenRemainder).toBe(0.25)
    expect(state.consumeEntityNumbers(1).tokenRemainder).toBe(0.25)
  })
})

describe('GameState setters', () => {
  it('sets the player and keeps the rest', () => {
    const state = makeState()
    const player = new Player({ ...state.player, position: { x: 90, y: 90 } })
    const next = state.withPlayer(player)
    expect(next.player).toBe(player)
    expect(next.office).toBe(state.office)
    expect(next.clods).toBe(state.clods)
  })

  it('sets the office and keeps the rest', () => {
    const state = makeState()
    const office = new Office({ ...state.office, level: 2 })
    const next = state.withOffice(office)
    expect(next.office).toBe(office)
    expect(next.player).toBe(state.player)
  })

  it('sets the shop and keeps the rest', () => {
    const state = makeState()
    const shop = state.shop.withPrices({
      clodPrice: 30,
      deskPrice: state.shop.deskPrice,
      tierUpgradePrices: state.shop.tierUpgradePrices,
    })
    const next = state.withShop(shop)
    expect(next.shop).toBe(shop)
    expect(next.tokens).toBe(state.tokens)
  })

  it('sets the progress and keeps the rest', () => {
    const state = makeState()
    const progress = state.progress.withCompletion(0.5)
    const next = state.withProgress(progress)
    expect(next.progress).toBe(progress)
    expect(next.trollSchedule).toBe(state.trollSchedule)
  })

  it('sets the troll schedule and keeps the rest', () => {
    const state = makeState()
    const next = state.withTrollSchedule({ secondsUntilNext: 5, swarm: EMPTY_SWARM_BAG })
    expect(next.trollSchedule).toEqual({ secondsUntilNext: 5, swarm: EMPTY_SWARM_BAG })
    expect(next.progress).toBe(state.progress)
  })
})

describe('GameState immutability', () => {
  it('returns a new GameState for each change and leaves the original as it was', () => {
    const state = makeState()
    const changes = [
      state.pay(1),
      state.earn(1),
      state.consumeEntityNumbers(1),
      state.withClods([]),
      state.addClod(clod1),
      state.withEnemies([]),
      state.withoutEnemy('enemy-1'),
      state.withTrollSchedule({ secondsUntilNext: 1, swarm: EMPTY_SWARM_BAG }),
    ]
    for (const next of changes) {
      expect(next).toBeInstanceOf(GameState)
      expect(next).not.toBe(state)
    }
    expect(state.tokens).toBe(10)
    expect(state.clods).toEqual([clod1, clod2])
    expect(state.nextEntityNumber).toBe(3)
    expect(state.enemies).toEqual([])
    expect(state.trollSchedule).toEqual({ secondsUntilNext: 30, swarm: EMPTY_SWARM_BAG })
  })
})
