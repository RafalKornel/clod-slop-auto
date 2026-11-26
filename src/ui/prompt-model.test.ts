import { describe, expect, it } from 'vitest'
import { Player } from '../core'
import { derivePrompt } from './prompt-model'
import { makeState } from './test-state'

const RANGE = 10

describe('derivePrompt', () => {
  it('shows nothing away from every interactable', () => {
    const base = makeState('clod', {})
    const state = makeState('clod', {
      player: new Player({ ...base.player, position: { x: 250, y: 90 } }),
    })
    expect(derivePrompt(state, RANGE)).toBeNull()
  })

  it('offers the next tier of a Clod with its price', () => {
    const prompt = derivePrompt(makeState('clod', {}), RANGE)
    expect(prompt).toEqual({
      kind: 'action',
      row: {
        label: 'Upgrade to Plus (20)',
        action: { kind: 'upgrade-clod', clodId: 'clod-0' },
        affordable: true,
      },
    })
  })

  it('marks an unaffordable upgrade but keeps the action', () => {
    const prompt = derivePrompt(makeState('clod', { tokens: 5 }), RANGE)
    expect(prompt?.kind).toBe('action')
    expect(prompt?.kind === 'action' && prompt.row.affordable).toBe(false)
  })

  it('says max tier for an Ultra Clod', () => {
    const base = makeState('clod', {})
    const state = makeState('clod', {
      clods: base.clods.map((c) => c.upgradedTo('ultra')),
    })
    expect(derivePrompt(state, RANGE)).toEqual({
      kind: 'info',
      text: 'Max tier',
    })
  })

  it('offers Buy Clod at an empty desk', () => {
    const prompt = derivePrompt(makeState('empty-desk', {}), RANGE)
    expect(prompt?.kind === 'action' && prompt.row).toEqual({
      label: 'Buy Clod (20)',
      action: { kind: 'buy-clod', deskId: 'desk-1' },
      affordable: true,
    })
  })

  it('offers Buy desk at a desk spot', () => {
    const prompt = derivePrompt(makeState('desk-spot', { tokens: 10 }), RANGE)
    expect(prompt?.kind === 'action' && prompt.row).toEqual({
      label: 'Buy desk (30)',
      action: { kind: 'buy-desk', spotId: 'spot-0' },
      affordable: false,
    })
  })

  it('shows tokens and a locked office upgrade at the Maestro desk', () => {
    const prompt = derivePrompt(makeState('maestro-desk', {}), RANGE)
    expect(prompt).toEqual({
      kind: 'maestro',
      tokensLabel: 'Tokens: 50',
      office: { kind: 'info', text: 'Finish It boots to unlock' },
      whip: {
        kind: 'action',
        row: {
          label: 'Upgrade whip to level 1 (40)',
          action: { kind: 'upgrade-whip' },
          affordable: true,
        },
      },
    })
  })

  it('says the whip is maxed at the Maestro desk', () => {
    const base = makeState('maestro-desk', {})
    const state = makeState('maestro-desk', {
      shop: base.shop.withWhipUpgrade({ kind: 'max-level' }),
    })
    const prompt = derivePrompt(state, RANGE)
    expect(prompt?.kind === 'maestro' && prompt.whip).toEqual({
      kind: 'info',
      text: 'Whip maxed',
    })
  })

  it('offers the office upgrade when available', () => {
    const base = makeState('maestro-desk', {})
    const state = makeState('maestro-desk', {
      shop: base.shop
        .withOfficeUpgrade({ kind: 'available', price: 100 })
        .withUnlockedOfficeLevel(2),
    })
    const prompt = derivePrompt(state, RANGE)
    expect(prompt?.kind === 'maestro' && prompt.office).toEqual({
      kind: 'action',
      row: {
        label: 'Upgrade office to level 2 (100)',
        action: { kind: 'upgrade-office' },
        affordable: false,
      },
    })
  })

  it('says the office is maxed', () => {
    const base = makeState('maestro-desk', {})
    const state = makeState('maestro-desk', {
      shop: base.shop.withOfficeUpgrade({ kind: 'max-level' }),
    })
    const prompt = derivePrompt(state, RANGE)
    expect(prompt?.kind === 'maestro' && prompt.office).toEqual({
      kind: 'info',
      text: 'Office maxed',
    })
  })

  it('shows the TV panel with no action', () => {
    expect(derivePrompt(makeState('tv', {}), RANGE)).toEqual({
      kind: 'tv',
    })
  })
})
