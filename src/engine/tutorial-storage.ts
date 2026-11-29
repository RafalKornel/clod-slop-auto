import { LESSON_IDS, TUTORIAL_OFF, startTutorial } from '../core'
import type { LessonId, Tutorial } from '../core'

/** localStorage key: the tutorial runs once per browser. */
const STORAGE_KEY = 'port-studio.tutorial'

/** The part of `Storage` used here. */
export type TutorialStore = Pick<Storage, 'getItem' | 'setItem'>

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null
}

/**
 * The tutorial to start the game with. A first visit, or a value that cannot be read, starts it
 * from the beginning; a finished or skipped one stays off.
 */
export function parseTutorial(stored: string | null): Tutorial {
  if (stored === null) return startTutorial([])
  try {
    const value: unknown = JSON.parse(stored)
    if (!isRecord(value)) return startTutorial([])
    if (value['kind'] === 'off') return TUTORIAL_OFF
    const seen = value['seen']
    if (!Array.isArray(seen)) return startTutorial([])
    return startTutorial(LESSON_IDS.filter((lesson: LessonId) => seen.includes(lesson)))
  } catch {
    return startTutorial([])
  }
}

/** What is kept: whether it is off, and the lessons had. A card left open starts over. */
export function serializeTutorial(tutorial: Tutorial): string {
  return JSON.stringify(
    tutorial.kind === 'off' ? { kind: 'off' } : { kind: 'on', seen: tutorial.seen },
  )
}

export function readTutorial(store: () => TutorialStore): Tutorial {
  try {
    return parseTutorial(store().getItem(STORAGE_KEY))
  } catch {
    // Storage can be blocked. The tutorial then runs on every load.
    return startTutorial([])
  }
}

/** A writer that saves the tutorial whenever what is kept changes. */
export function createTutorialWriter(store: () => TutorialStore): (tutorial: Tutorial) => void {
  let written = ''
  return (tutorial) => {
    const value = serializeTutorial(tutorial)
    if (value === written) return
    written = value
    try {
      store().setItem(STORAGE_KEY, value)
    } catch {
      // Storage can be blocked. Progress then lasts until reload.
    }
  }
}
