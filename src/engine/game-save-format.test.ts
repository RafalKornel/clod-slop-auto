import { describe, expect, it } from 'vitest'
import { createOfficeScene } from '../scenes'
import { snapshotGame } from './game-save'
import { SAVE_VERSION, parseSavedGame } from './game-save-format'

const valid = JSON.stringify(snapshotGame(createOfficeScene().initialState))

function withField(field: string, value: unknown): string {
  return JSON.stringify({ ...JSON.parse(valid), [field]: value })
}

describe('game save format', () => {
  it('reads back a save it wrote', () => {
    expect(parseSavedGame(valid)).toEqual(JSON.parse(valid))
  })

  it('gives null for no save, text that is not JSON, and other shapes', () => {
    for (const stored of [null, '', 'nonsense', '3', 'null', '[]', '{}']) {
      expect(parseSavedGame(stored)).toBeNull()
    }
  })

  it('ignores another version', () => {
    expect(parseSavedGame(withField('version', SAVE_VERSION + 1))).toBeNull()
  })

  it('rejects values out of range or of the wrong kind', () => {
    const bad: [string, unknown][] = [
      ['officeLevel', 0],
      ['officeLevel', 1.5],
      ['tokens', -1],
      ['tokens', '5'],
      ['tokenRemainder', 1],
      ['nextEntityNumber', null],
      ['progress', { stage: 'nope', completion: 0, completedStages: [] }],
      ['progress', { stage: 'it-boots', completion: 2, completedStages: [] }],
      ['progress', { stage: 'it-boots', completion: 0, completedStages: ['it-boots', 'x'] }],
      ['clods', [{ id: 'desk-1', deskIndex: 0, tier: 'free', motivation: 0.5 }]],
      ['clods', [{ id: 'clod-1', deskIndex: 0, tier: 'gold', motivation: 0.5 }]],
      ['clods', [{ id: 'clod-1', deskIndex: 0, tier: 'free', motivation: 0.5 }, 'x']],
    ]
    for (const [field, value] of bad) {
      expect(parseSavedGame(withField(field, value)), field).toBeNull()
    }
  })
})
