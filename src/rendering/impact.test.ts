import { describe, expect, it } from 'vitest'
import type { GameEvent } from '../core'
import { IMPACT_LOOK, cameraShake, impactCommands, knockOffset, struckAge } from './impact'
import { CLOD_HIT_SECONDS } from './hit-effect'
import type { Impact } from './impact'
import { impactsForEvents } from './impact-events'
import { createImpactStore } from './impact-store'
import { makeState } from './test-fixtures'

const heavy: Impact = {
  at: { x: 0, y: 0 },
  direction: { x: 1, y: 0 },
  target: { kind: 'enemy', enemyId: 'enemy-1' },
  weight: 'heavy',
  startedAt: 10,
}

describe('knockOffset', () => {
  it('knocks the target out along the hit at once and eases back', () => {
    const target = { kind: 'enemy', enemyId: 'enemy-1' } as const
    expect(knockOffset([heavy], target, 10).x).toBeCloseTo(IMPACT_LOOK.heavy.knock)
    const later = knockOffset([heavy], target, 10 + IMPACT_LOOK.heavy.seconds / 2).x
    expect(later).toBeGreaterThan(0)
    expect(later).toBeLessThan(IMPACT_LOOK.heavy.knock)
    expect(knockOffset([heavy], target, 10 + IMPACT_LOOK.heavy.seconds)).toEqual({ x: 0, y: 0 })
  })

  it('leaves other targets alone', () => {
    expect(knockOffset([heavy], { kind: 'enemy', enemyId: 'enemy-2' }, 10)).toEqual({ x: 0, y: 0 })
    expect(knockOffset([heavy], { kind: 'clod', clodId: 'clod-1' }, 10)).toEqual({ x: 0, y: 0 })
  })
})

describe('struckAge', () => {
  const target = { kind: 'enemy', enemyId: 'enemy-1' } as const

  it('is the age of the hit until the given seconds have passed', () => {
    expect(struckAge([heavy], target, 9.99, 0.3)).toBeNull()
    expect(struckAge([heavy], target, 10, 0.3)).toBe(0)
    expect(struckAge([heavy], target, 10.29, 0.3)).toBeCloseTo(0.29)
    expect(struckAge([heavy], target, 10.3, 0.3)).toBeNull()
  })

  it('counts from the latest hit', () => {
    expect(struckAge([{ ...heavy, startedAt: 10.1 }, heavy], target, 10.15, 0.3)).toBeCloseTo(0.05)
  })

  it('ignores hits on other targets', () => {
    expect(struckAge([heavy], { kind: 'enemy', enemyId: 'enemy-2' }, 10, 0.3)).toBeNull()
    expect(struckAge([], target, 10, 0.3)).toBeNull()
  })
})

describe('cameraShake', () => {
  const release: Impact = { ...heavy, target: { kind: 'none' } }

  it('shakes for a spin release, and stops when it is over', () => {
    const shake = cameraShake([release], 10.02)
    expect(Math.hypot(shake.x, shake.y)).toBeGreaterThan(0)
    expect(cameraShake([release], 10 + IMPACT_LOOK.heavy.shakeSeconds + 0.01)).toEqual({ x: 0, y: 0 })
  })

  it('leaves hits to the whip kicks, so enemy hits do not shake here', () => {
    expect(cameraShake([heavy], 10.02)).toEqual({ x: 0, y: 0 })
  })

  it('shakes an overcharged release at its peak: 1.3 world units, half the old 2.6', () => {
    const overcharged: Impact = { ...heavy, weight: 'huge', target: { kind: 'none' } }
    expect(IMPACT_LOOK.huge.shake).toBeCloseTo(1.3)
    const peak = cameraShake([overcharged], 10)
    expect(Math.hypot(peak.x, peak.y)).toBeCloseTo(1.3)
  })

  it('keeps the normal hit shake (heavy) as it was', () => {
    expect(IMPACT_LOOK.heavy.shake).toBeCloseTo(1.2)
  })
})

describe('impactCommands', () => {
  it('draws a burst per running impact, none for a spin release', () => {
    expect(impactCommands([heavy], 10.01).filter((c) => c.kind === 'line')).toHaveLength(IMPACT_LOOK.heavy.rays)
    expect(impactCommands([{ ...heavy, target: { kind: 'none' } }], 10.01)).toEqual([])
    expect(impactCommands([heavy], 11)).toEqual([])
  })
})

describe('impactsForEvents', () => {
  const state = makeState()

  it('makes a light impact at a whipped Clod, pointing away from the player', () => {
    const event: GameEvent = {
      kind: 'clod-whipped',
      clodId: 'clod-1',
      tokensEarned: 2,
      motivationGained: 0.2,
      tokensCritical: false,
      motivationCritical: false,
    }
    const [impact] = impactsForEvents([event], state, state, 5)
    expect(impact).toMatchObject({ weight: 'light', target: { kind: 'clod', clodId: 'clod-1' }, startedAt: 5 })
    expect(Math.hypot(impact?.direction.x ?? 0, impact?.direction.y ?? 0)).toBeCloseTo(1)
  })

  it('makes a heavy or huge impact for enemy hits, and shakes on a spin release', () => {
    const [enemy] = state.enemies
    if (enemy === undefined) throw new Error('fixture has no enemy')
    const hit = { kind: 'enemy-hit', enemyId: enemy.id, enemyKind: enemy.kind, damage: 5 } as const
    expect(impactsForEvents([{ ...hit, critical: false }], state, state, 0)[0]?.weight).toBe('heavy')
    expect(impactsForEvents([{ ...hit, critical: true }], state, state, 0)[0]?.weight).toBe('huge')
    const spun = impactsForEvents([{ kind: 'whip-spun', power: 'overcharged' }], state, state, 0)
    expect(spun).toEqual([expect.objectContaining({ weight: 'huge', target: { kind: 'none' } })])
  })

  it('skips events with nothing to place', () => {
    expect(impactsForEvents([{ kind: 'whip-cracked', aimAngle: 0, direction: 1 }], state, state, 0)).toEqual([])
  })
})

describe('createImpactStore', () => {
  it('keeps impacts until they are over', () => {
    const store = createImpactStore()
    const state = makeState()
    store.record([{ kind: 'whip-spun', power: 'charged' }], state, state, 1)
    expect(store.live(1.05)).toHaveLength(1)
    expect(store.live(5)).toEqual([])
  })

  it('keeps a Clod hit for its whole reaction, past the spark', () => {
    const store = createImpactStore()
    const state = makeState()
    const event: GameEvent = {
      kind: 'clod-whipped',
      clodId: 'clod-1',
      tokensEarned: 2,
      motivationGained: 0.2,
      tokensCritical: false,
      motivationCritical: false,
    }
    store.record([event], state, state, 1)
    expect(store.live(1 + CLOD_HIT_SECONDS - 0.01)).toHaveLength(1)
    expect(store.live(1 + CLOD_HIT_SECONDS)).toEqual([])
  })
})
