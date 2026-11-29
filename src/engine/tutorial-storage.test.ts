import { describe, expect, it } from 'vitest'
import { TUTORIAL_OFF, startTutorial } from '../core'
import { createTutorialWriter, parseTutorial, readTutorial, serializeTutorial } from './tutorial-storage'

describe('tutorial storage', () => {
  it('starts the tutorial on a first visit and on a value it cannot read', () => {
    for (const stored of [null, 'nonsense', '3', 'null', '{"kind":"on"}']) {
      expect(parseTutorial(stored)).toEqual(startTutorial([]))
    }
  })

  it('keeps the lessons had and drops unknown ones', () => {
    expect(parseTutorial('{"kind":"on","seen":["welcome","gone",4]}')).toEqual(
      startTutorial(['welcome']),
    )
  })

  it('keeps a skipped tutorial off', () => {
    expect(parseTutorial(serializeTutorial(TUTORIAL_OFF))).toEqual(TUTORIAL_OFF)
  })

  it('starts the tutorial when storage is blocked', () => {
    const blocked = () => {
      throw new Error('blocked')
    }
    expect(readTutorial(blocked)).toEqual(startTutorial([]))
    expect(() => createTutorialWriter(blocked)(TUTORIAL_OFF)).not.toThrow()
  })

  it('writes only when what is kept changes', () => {
    const writes: string[] = []
    const write = createTutorialWriter(() => ({
      getItem: () => null,
      setItem: (_key, value) => {
        writes.push(value)
      },
    }))
    write(startTutorial([]))
    write(startTutorial([]))
    write(startTutorial(['welcome']))
    expect(writes).toHaveLength(2)
  })
})
