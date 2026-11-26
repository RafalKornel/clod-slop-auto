import { describe, expect, it } from 'vitest'
import type { ClodId, DeskId, GameState } from '../core'
import { deriveBuyClodStatus, deriveHud } from './hud-model'

type StateOptions = {
  readonly tokens: number
  readonly price: number
  readonly clods: number
  readonly desks: number
  readonly completion: number
}

const DEFAULTS: StateOptions = {
  tokens: 0,
  price: 10,
  clods: 1,
  desks: 2,
  completion: 0,
}

function makeState(overrides: Partial<StateOptions>): GameState {
  const o = { ...DEFAULTS, ...overrides }
  const deskId = (i: number): DeskId => `desk-${i}`
  const clodId = (i: number): ClodId => `clod-${i}`
  return {
    office: {
      level: 1,
      bounds: { x: 0, y: 0, width: 100, height: 100 },
      entrance: { x: 0, y: 0 },
      desks: Array.from({ length: o.desks }, (_, i) => ({
        id: deskId(i),
        bounds: { x: 0, y: 0, width: 1, height: 1 },
        seat: { x: 0, y: 0 },
      })),
      deskSpots: [],
      tv: { bounds: { x: 0, y: 0, width: 1, height: 1 } },
      maestroDesk: { bounds: { x: 0, y: 0, width: 1, height: 1 } },
    },
    player: {
      position: { x: 0, y: 0 },
      radius: 8,
      facing: 'down',
      motion: 'still',
      whip: { kind: 'ready' },
    },
    clods: Array.from({ length: o.clods }, (_, i) => ({
      id: clodId(i),
      deskId: deskId(i),
      tier: 'free',
      motivation: 1,
      activity: { kind: 'working' },
    })),
    trolls: [],
    trollSchedule: { secondsUntilNext: 10 },
    tokens: o.tokens,
    shop: {
      clodPrice: o.price,
      deskPrice: 30,
      tierUpgradePrices: { free: 20, plus: 40, pro: 80 },
      officeUpgrade: { kind: 'locked' },
      unlockedOfficeLevel: 1,
    },
    progress: {
      stage: 'it-boots',
      completion: o.completion,
      completedStages: [],
    },
    nextEntityNumber: 10,
  }
}

describe('deriveBuyClodStatus', () => {
  it('is available when affordable with a free desk', () => {
    expect(deriveBuyClodStatus(makeState({ tokens: 10 }))).toEqual({
      kind: 'available',
    })
  })

  it('reports missing tokens', () => {
    expect(deriveBuyClodStatus(makeState({ tokens: 4, price: 10 }))).toEqual({
      kind: 'not-enough-tokens',
      missing: 6,
    })
  })

  it('reports no free desk before checking tokens', () => {
    expect(
      deriveBuyClodStatus(makeState({ tokens: 0, clods: 2, desks: 2 })),
    ).toEqual({ kind: 'no-free-desk' })
  })
})

describe('deriveHud', () => {
  it('labels tokens and the buy button', () => {
    const hud = deriveHud(makeState({ tokens: 7, price: 12 }))
    expect(hud.tokens).toBe(7)
    expect(hud.tokensLabel).toBe('7 tokens')
    expect(hud.shop.buyLabel).toBe('Buy a Clod (12 tokens)')
  })

  it('uses the singular for one token', () => {
    const hud = deriveHud(makeState({ tokens: 1, price: 1 }))
    expect(hud.tokensLabel).toBe('1 token')
    expect(hud.shop.buyLabel).toBe('Buy a Clod (1 token)')
  })

  it('rounds progress to whole percent', () => {
    const hud = deriveHud(makeState({ completion: 0.376 }))
    expect(hud.progress.percent).toBe(38)
    expect(hud.progress.percentLabel).toBe('38%')
    expect(hud.progress.stageLabel).toBe('Stage 1: It boots')
  })

  it('clamps out-of-range completion', () => {
    expect(deriveHud(makeState({ completion: 1.4 })).progress.percent).toBe(100)
    expect(deriveHud(makeState({ completion: -1 })).progress.percent).toBe(0)
  })

  it('shows the milestone being worked towards', () => {
    expect(deriveHud(makeState({ completion: 0 })).progress.milestoneLabel).toBe(
      'Recompile runtime',
    )
    expect(
      deriveHud(makeState({ completion: 0.5 })).progress.milestoneLabel,
    ).toBe('First crash log')
  })

  it('shows completion when every milestone is reached', () => {
    expect(deriveHud(makeState({ completion: 1 })).progress.milestoneLabel).toBe(
      'Stage complete',
    )
  })

  it('lists milestone markers as percent', () => {
    expect(deriveHud(makeState({})).progress.markerPercents).toEqual([
      25, 50, 75, 100,
    ])
  })
})
