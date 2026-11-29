import { describe, expect, it } from 'vitest'
import type { OfficeRow, PromptView } from '../prompt-model'
import { deriveInteractButton } from './interact-button-model'

function action(affordable: boolean): OfficeRow {
  return {
    kind: 'action',
    row: {
      label: 'Buy Clod',
      price: '100 T',
      detail: '',
      action: { kind: 'interact' },
      affordable,
    },
  }
}

const locked: OfficeRow = { kind: 'locked', subject: 'House', condition: 'Finish the phase' }
const maxed: OfficeRow = { kind: 'info', text: 'Fully upgraded' }

function inEveryPanel(row: OfficeRow): readonly PromptView[] {
  return [row, { kind: 'jayson', office: row }, { kind: 'drum-kit', title: 'Drum kit', whip: row }]
}

describe('deriveInteractButton', () => {
  it('shows Interact while the panel offers an action', () => {
    for (const prompt of inEveryPanel(action(true))) {
      expect(deriveInteractButton(prompt, false)).toEqual({ kind: 'interact', affordable: true })
    }
  })

  it('keeps an action the player cannot afford, marked as such', () => {
    expect(deriveInteractButton(action(false), false)).toEqual({
      kind: 'interact',
      affordable: false,
    })
  })

  it('hides with nothing to do', () => {
    const prompts = [null, { kind: 'tv' } as const, ...inEveryPanel(locked), ...inEveryPanel(maxed)]
    for (const prompt of prompts) {
      expect(deriveInteractButton(prompt, false)).toEqual({ kind: 'hidden' })
    }
  })

  it('is Next on an explaining card, whatever is in range', () => {
    expect(deriveInteractButton(null, true)).toEqual({ kind: 'next' })
    expect(deriveInteractButton(action(true), true)).toEqual({ kind: 'next' })
  })
})
