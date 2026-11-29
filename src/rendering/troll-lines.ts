import { animationPhase } from './character-animations'

/**
 * What a spamming troll types, taken from the forum jokes in `INSIDE_JOKES.md`. Written as
 * short paraphrases: the joke is referenced, no real user is quoted.
 */
export const TROLL_LINES: readonly [string, ...string[]] = [
  'the files will never drop',
  "it's still worse than console",
  '60fps, when?',
  'still crashes on my laptop',
  'AI kids wont reach the menu',
  'who even cares, port soon',
  'can i play if my pc is not compiled',
  'recomp when though',
  "ill eat my own poo at 30fps",
  'AI is not a magic wand',
]

/**
 * The one line a troll types. Fixed by its id, so each troll keeps the same line and a crowd
 * does not chant in unison.
 */
export function trollLine(id: string): string {
  const index = Math.floor(animationPhase(id) * TROLL_LINES.length)
  return TROLL_LINES[Math.min(TROLL_LINES.length - 1, index)] ?? TROLL_LINES[0]
}
