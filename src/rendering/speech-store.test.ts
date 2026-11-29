import { describe, expect, it } from 'vitest'
import type { GameEvent, RandomSource } from '../core'
import { MAESTRO_LINE_CHANCE, MAESTRO_LINES, SPEECH_LIFETIME_SECONDS, createSpeechStore } from './speech-store'

const crack: GameEvent = { kind: 'whip-cracked', aimAngle: 0, direction: 1 }
const other: GameEvent = { kind: 'stage-started', stage: 'it-boots' }

/** A random source that returns `values` in order, then 0.99. */
function sequence(...values: number[]): RandomSource {
  let index = 0
  return () => {
    const value = values[index] ?? 0.99
    index += 1
    return value
  }
}

describe('speech store', () => {
  it('says a line on a whip crack when the chance comes up', () => {
    const store = createSpeechStore(sequence(0, 0.5))
    store.record([crack], 10)
    expect(store.live(10)).toEqual({ text: MAESTRO_LINES[Math.floor(0.5 * MAESTRO_LINES.length)], bornAt: 10 })
  })

  it('stays quiet when the chance does not come up', () => {
    const store = createSpeechStore(sequence(MAESTRO_LINE_CHANCE))
    store.record([crack], 10)
    expect(store.live(10)).toBeNull()
  })

  it('ignores other events', () => {
    const store = createSpeechStore(sequence(0, 0))
    store.record([other], 10)
    expect(store.live(10)).toBeNull()
  })

  it('keeps the line up for the lifetime, then drops it', () => {
    const store = createSpeechStore(sequence(0, 0))
    store.record([crack], 10)
    expect(store.live(10 + SPEECH_LIFETIME_SECONDS - 0.01)).not.toBeNull()
    expect(store.live(10 + SPEECH_LIFETIME_SECONDS)).toBeNull()
  })

  it('shows one line at a time: a new one replaces the old', () => {
    const store = createSpeechStore(sequence(0, 0, 0, 0.99))
    store.record([crack], 10)
    store.record([crack], 11)
    expect(store.live(11)).toEqual({ text: MAESTRO_LINES[MAESTRO_LINES.length - 1], bornAt: 11 })
  })

  it('only says lines from the Maestro list', () => {
    expect(MAESTRO_LINES).toContain('not my tempo')
    expect(MAESTRO_LINES.length).toBeGreaterThan(3)
  })
})
