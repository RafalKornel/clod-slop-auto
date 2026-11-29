import { describe, expect, it } from 'vitest'
import { PortProgress, Player } from '../core'
import type { StageId, WhipMove } from '../core'
import { derivePrompt } from './prompt-model'
import { makeState } from './test-state'

const RANGE = 10

function stageAt(stage: StageId): PortProgress {
  return new PortProgress({ stage, completion: 0, completedStages: [] })
}

describe('derivePrompt', () => {
  it('shows nothing away from every interactable', () => {
    const base = makeState('clod', {})
    const state = makeState('clod', {
      player: new Player({ ...base.player, position: { x: 250, y: 90 } }),
    })
    expect(derivePrompt(state, RANGE)).toBeNull()
  })

  it('offers the next tier of a Clod as Upgrade with its price', () => {
    const prompt = derivePrompt(makeState('clod', { progress: stageAt('it-runs') }), RANGE)
    expect(prompt).toEqual({
      kind: 'action',
      row: {
        label: 'Upgrade Free → Pro',
        price: '20',
        detail: '',
        action: { kind: 'upgrade-clod', clodId: 'clod-0' },
        affordable: true,
      },
    })
  })

  it('shows a locked next tier as locked, with the stage that unlocks it', () => {
    const prompt = derivePrompt(makeState('clod', {}), RANGE)
    expect(prompt).toEqual({
      kind: 'locked',
      subject: 'Clod',
      condition: 'Finish current phase to unlock',
    })
  })

  it('names the stage for a Max tier that is still locked', () => {
    const base = makeState('clod', {})
    const prompt = derivePrompt(
      makeState('clod', {
        progress: stageAt('it-runs'),
        clods: base.clods.map((c) => c.upgradedTo('pro')),
      }),
      RANGE,
    )
    expect(prompt).toEqual({
      kind: 'locked',
      subject: 'Clod',
      condition: 'Finish current phase to unlock',
    })
  })

  it('names the phase to reach for a tier more than one phase away', () => {
    const base = makeState('clod', {})
    const state = makeState('clod', { clods: base.clods.map((c) => c.upgradedTo('pro')) })
    expect(derivePrompt(state, RANGE)).toMatchObject({
      condition: 'Reach phase 3: It renders to unlock',
    })
  })

  it('marks an unaffordable upgrade but keeps the action', () => {
    const prompt = derivePrompt(makeState('clod', { tokens: 5, progress: stageAt('it-runs') }), RANGE)
    expect(prompt?.kind).toBe('action')
    expect(prompt?.kind === 'action' && prompt.row.affordable).toBe(false)
  })

  it('says an AGI Clod is fully upgraded', () => {
    const base = makeState('clod', {})
    const state = makeState('clod', {
      clods: base.clods.map((c) => c.upgradedTo('agi')),
    })
    expect(derivePrompt(state, RANGE)).toEqual({
      kind: 'info',
      text: 'Clod fully upgraded',
    })
  })

  it('offers Buy Clod at an empty desk with its price apart from the label', () => {
    const prompt = derivePrompt(makeState('empty-desk', {}), RANGE)
    expect(prompt?.kind === 'action' && prompt.row).toEqual({
      label: 'Buy Clod',
      price: '20',
      detail: '',
      action: { kind: 'buy-clod', deskId: 'desk-1' },
      affordable: true,
    })
  })

  it('offers Buy desk at a desk spot', () => {
    const prompt = derivePrompt(makeState('desk-spot', { tokens: 10 }), RANGE)
    expect(prompt?.kind === 'action' && prompt.row).toEqual({
      label: 'Buy desk',
      price: '30',
      detail: '',
      action: { kind: 'buy-desk', spotId: 'spot-0' },
      affordable: false,
    })
  })

  it('shows only the office upgrade at Jayson', () => {
    expect(derivePrompt(makeState('jayson', {}), RANGE)).toEqual({
      kind: 'jayson',
      office: {
        kind: 'locked',
        subject: 'House',
        condition: 'Finish current phase to unlock',
      },
    })
  })

  it('names the drum kit and offers the whip upgrade there', () => {
    expect(derivePrompt(makeState('drum-kit', {}), RANGE)).toEqual({
      kind: 'drum-kit',
      title: 'Drum kit',
      whip: {
        kind: 'action',
        row: {
          label: 'Upgrade whip Lv 0 → 1',
          price: '40',
          detail: '',
          action: { kind: 'upgrade-whip' },
          affordable: true,
        },
      },
    })
  })

  it.each<[WhipMove[], string]>([
    [['backhand', 'charge-spin'], 'Backhand combo, Charge spin'],
    [['long-charge'], 'Long charge'],
    [['auto-attack'], 'Auto attack'],
  ])('names the moves %j as the whip upgrade detail', (unlocks, detail) => {
    const base = makeState('drum-kit', {})
    const state = makeState('drum-kit', {
      shop: base.shop.withWhipUpgrade({ kind: 'available', price: 40, unlocks }),
    })
    const prompt = derivePrompt(state, RANGE)
    expect(prompt?.kind === 'drum-kit' && prompt.whip).toMatchObject({
      kind: 'action',
      row: { label: 'Upgrade whip Lv 0 → 1', price: '40', detail },
    })
  })

  it('says which stage unlocks a locked whip upgrade', () => {
    const base = makeState('drum-kit', {})
    const state = makeState('drum-kit', {
      shop: base.shop.withWhipUpgrade({ kind: 'locked', stage: 'it-runs' }),
    })
    const prompt = derivePrompt(state, RANGE)
    expect(prompt?.kind === 'drum-kit' && prompt.whip).toEqual({
      kind: 'locked',
      subject: 'Whip',
      condition: 'Finish phase 2: It runs to unlock',
    })
  })

  it('says the whip is fully upgraded at the drum kit', () => {
    const base = makeState('drum-kit', {})
    const state = makeState('drum-kit', {
      shop: base.shop.withWhipUpgrade({ kind: 'max-level' }),
    })
    const prompt = derivePrompt(state, RANGE)
    expect(prompt?.kind === 'drum-kit' && prompt.whip).toEqual({
      kind: 'info',
      text: 'Whip fully upgraded',
    })
  })

  it('offers the office upgrade when available', () => {
    const base = makeState('jayson', {})
    const state = makeState('jayson', {
      shop: base.shop
        .withOfficeUpgrade({ kind: 'available', price: 100 })
        .withUnlockedOfficeLevel(2),
    })
    const prompt = derivePrompt(state, RANGE)
    expect(prompt?.kind === 'jayson' && prompt.office).toEqual({
      kind: 'action',
      row: {
        label: 'Upgrade house Lv 1 → 2',
        price: '100',
        detail: '',
        action: { kind: 'upgrade-office' },
        affordable: false,
      },
    })
  })

  it('says the house is fully upgraded', () => {
    const base = makeState('jayson', {})
    const state = makeState('jayson', {
      shop: base.shop.withOfficeUpgrade({ kind: 'max-level' }),
    })
    const prompt = derivePrompt(state, RANGE)
    expect(prompt?.kind === 'jayson' && prompt.office).toEqual({
      kind: 'info',
      text: 'House fully upgraded',
    })
  })

  it('shows the TV panel with no action', () => {
    expect(derivePrompt(makeState('tv', {}), RANGE)).toEqual({
      kind: 'tv',
    })
  })
})
