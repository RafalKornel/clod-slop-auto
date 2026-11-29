import { describe, expect, it } from 'vitest'
import { createOfficeScene } from '../scenes'
import { clearSavedGame, createGameWriter, readSavedGame } from './game-save-storage'

const state = createOfficeScene().initialState

describe('game save storage', () => {
  it('forgets the saved game when a new game starts', () => {
    const removed: string[] = []
    clearSavedGame(() => ({
      getItem: () => null,
      setItem: () => undefined,
      removeItem: (key) => {
        removed.push(key)
      },
    }))
    expect(removed).toEqual(['port-studio.game'])
  })

  it('does not throw when storage is blocked on a new game', () => {
    expect(() =>
      clearSavedGame(() => {
        throw new Error('blocked')
      }),
    ).not.toThrow()
  })

  it('reads nothing on a first visit', () => {
    expect(
      readSavedGame(() => ({ getItem: () => null, setItem: () => undefined, removeItem: () => undefined })),
    ).toBeNull()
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
      removeItem: () => undefined,
    }))
    write(state)
    write(state)
    write(state.earn(10))
    expect(writes).toHaveLength(2)
  })
})
