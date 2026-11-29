import { describe, expect, it } from 'vitest'
import { parseSoundOn, readSoundOn, writeSoundOn } from './sound-storage'

describe('sound storage', () => {
  it('is on for a first visit and for a value it does not know', () => {
    expect(parseSoundOn(null)).toBe(true)
    expect(parseSoundOn('nonsense')).toBe(true)
    expect(parseSoundOn('on')).toBe(true)
  })

  it('stays off once saved off', () => {
    expect(parseSoundOn('off')).toBe(false)
  })

  it('is on when storage is blocked, and saving does not throw', () => {
    const blocked = () => {
      throw new Error('blocked')
    }
    expect(readSoundOn(blocked)).toBe(true)
    expect(() => writeSoundOn(blocked, false)).not.toThrow()
  })

  it('saves the value it is given', () => {
    const values = new Map<string, string>()
    const store = () => ({
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => {
        values.set(key, value)
      },
    })
    writeSoundOn(store, false)
    expect(readSoundOn(store)).toBe(false)
    writeSoundOn(store, true)
    expect(readSoundOn(store)).toBe(true)
  })
})
