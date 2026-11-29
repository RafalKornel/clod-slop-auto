import { describe, expect, it } from 'vitest'
import { createOfficeScene } from '../scenes'
import { createGameWriter, readSavedGame } from './game-save-storage'

const state = createOfficeScene().initialState

describe('game save storage', () => {
  it('reads nothing on a first visit', () => {
    expect(readSavedGame(() => ({ getItem: () => null, setItem: () => undefined }))).toBeNull()
  })

  it('reads nothing when storage is blocked', () => {
    const blocked = () => {
      throw new Error('blocked')
    }
    expect(readSavedGame(blocked)).toBeNull()
    expect(() => createGameWriter(blocked)(state)).not.toThrow()
  })

  it('writes only when what is kept changes', () => {
    const writes: string[] = []
    const write = createGameWriter(() => ({
      getItem: () => null,
      setItem: (_key, value) => {
        writes.push(value)
      },
    }))
    write(state)
    write(state)
    write(state.earn(10))
    expect(writes).toHaveLength(2)
  })
})
