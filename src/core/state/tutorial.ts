import type { Vec2 } from '../math/vec2'
import type { ClodId, DeskId, EnemyId, SubagentId } from './ids'

/** Every lesson of the tutorial. Each one is taught once. */
export const LESSON_IDS = [
  'welcome',
  'flee',
  'flee-return',
  'troll',
  'dmca',
  'frenzy',
  'subagent',
  'rotate',
  'enemy-down',
  'repel',
  'backhand',
  'charge',
  'overcharge',
  'auto-attack',
  'critical',
  'upgrade-clod',
  'office-upgrade',
  'buy-clod',
  'whip-upgrade',
  'tv',
  'jayson',
  'drum-kit',
] as const

export type LessonId = (typeof LESSON_IDS)[number]

/** One card of a lesson. `ui` has the words for each. */
export type TutorialStepId =
  | 'welcome-you'
  | 'welcome-walk'
  | 'welcome-clod'
  | 'welcome-whip'
  | 'welcome-tokens'
  | 'welcome-income'
  | 'welcome-faces'
  | 'welcome-motivation'
  | 'welcome-nearest'
  | 'welcome-tier'
  | 'welcome-progress'
  | 'welcome-stage'
  | 'critical-hits'
  | 'tv-visit'
  | 'rotate-clods'
  | 'flee-ran'
  | 'flee-face'
  | 'flee-whip'
  | 'flee-returning'
  | 'troll-arrived'
  | 'troll-attack'
  | 'troll-health'
  | 'troll-whip'
  | 'dmca-arrived'
  | 'dmca-steal'
  | 'dmca-whip'
  | 'frenzy-start'
  | 'frenzy-face'
  | 'subagent-spawned'
  | 'subagent-whip'
  | 'enemy-down-paid'
  | 'repel-pushed'
  | 'backhand-try'
  | 'charge-intro'
  | 'charge-try'
  | 'overcharge-try'
  | 'auto-attack-intro'
  | 'office-afford'
  | 'office-jayson'
  | 'office-buy'
  | 'office-new-desk'
  | 'upgrade-clod-afford'
  | 'upgrade-clod-buy'
  | 'upgrade-clod-done'
  | 'buy-clod-desk'
  | 'buy-clod-buy'
  | 'buy-clod-done'
  | 'whip-upgrade-afford'
  | 'whip-upgrade-buy'
  | 'tv-stages'
  | 'tv-milestones'
  | 'jayson-sells'
  | 'drum-kit-sells'

/** The entity a lesson is about. */
export type TutorialSubject =
  | { readonly kind: 'none' }
  | { readonly kind: 'clod'; readonly clodId: ClodId }
  | { readonly kind: 'enemy'; readonly enemyId: EnemyId }
  | { readonly kind: 'subagent'; readonly subagentId: SubagentId }
  | { readonly kind: 'desk'; readonly deskId: DeskId }
  /**
   * A floating number that just appeared at a spot, such as the tokens a defeated enemy paid or a
   * critical hit. `text` is the number as the office shows it.
   */
  | {
      readonly kind: 'number'
      readonly at: Vec2
      readonly text: string
      readonly tone: 'tokens' | 'damage'
    }

/** `explain` waits for the player to click on; `task` waits for the player to do something. */
export type TutorialStepMode = 'explain' | 'task'

export type TutorialCard =
  | { readonly kind: 'none' }
  | {
      readonly kind: 'step'
      readonly lesson: LessonId
      readonly id: TutorialStepId
      readonly mode: TutorialStepMode
      /** From 1 to `count`. */
      readonly number: number
      readonly count: number
      readonly subject: TutorialSubject
    }

/** Seconds counted towards the lessons that wait before they start. */
export type TutorialWaits = {
  /** With the scripted DMCA agent able to come. */
  readonly dmcaReadySeconds: number
  /** With a Clod running away. */
  readonly fleeSeconds: number
  /** With a Clod walking back to its desk. */
  readonly returnSeconds: number
  /** Left to count down before the next lesson can start. */
  readonly pauseSeconds: number
}

export type Tutorial =
  | { readonly kind: 'off' }
  | {
      readonly kind: 'on'
      /** The lessons already finished. */
      readonly seen: readonly LessonId[]
      /** The card on screen. While there is one, everything but the player stands still. */
      readonly card: TutorialCard
      readonly waits: TutorialWaits
    }

export const TUTORIAL_OFF: Tutorial = { kind: 'off' }

/** Whether a running tutorial still has to teach `lesson`. */
export function isUntaught(tutorial: Tutorial, lesson: LessonId): boolean {
  return tutorial.kind === 'on' && !tutorial.seen.includes(lesson)
}

/** A running tutorial with the lessons in `seen` already done and no card on screen. */
export function startTutorial(seen: readonly LessonId[]): Tutorial {
  return {
    kind: 'on',
    seen,
    card: { kind: 'none' },
    waits: { dmcaReadySeconds: 0, fleeSeconds: 0, returnSeconds: 0, pauseSeconds: 0 },
  }
}
