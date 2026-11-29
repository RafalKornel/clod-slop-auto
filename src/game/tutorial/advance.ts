import { LESSON_IDS } from '../../core'
import type {
  GameEvent,
  GameState,
  LessonId,
  StepInput,
  Tutorial,
  TutorialCard,
  TutorialStepId,
  TutorialSubject,
} from '../../core'
import type { GameTuning } from '../tuning'
import { isGoalMet, isSubjectGone } from './goals'
import { SCRIPTS, URGENT_LESSONS, isPurchase } from './script'
import { advanceWaits, spawnScripted } from './scripted-spawns'
import { triggerFor } from './triggers'
import type { TriggerContext } from './triggers'

type RunningTutorial = Extract<Tutorial, { kind: 'on' }>
type Card = Extract<TutorialCard, { kind: 'step' }>

/** Lessons that also teach another one: after a purchase, its seller needs no card of its own. */
const COVERS: Readonly<Partial<Record<LessonId, LessonId>>> = {
  'office-upgrade': 'jayson',
  'whip-upgrade': 'drum-kit',
}

/** `seen` with `lesson` finished, and the lesson it covers. */
function withFinished(seen: readonly LessonId[], lesson: LessonId): readonly LessonId[] {
  const covered = COVERS[lesson]
  const taught = covered === undefined || seen.includes(covered) ? [lesson] : [lesson, covered]
  return [...seen, ...taught]
}

/** The card number `number` (from 1) of `lesson`, or none past the last one. */
export function cardAt(lesson: LessonId, number: number, subject: TutorialSubject): TutorialCard {
  const script = SCRIPTS[lesson]
  const step = script[number - 1]
  if (step === undefined) return { kind: 'none' }
  const mode = step.goal.kind === 'next' ? 'explain' : 'task'
  return { kind: 'step', lesson, id: step.id, mode, number, count: script.length, subject }
}

function clickedSteps(input: StepInput): readonly TutorialStepId[] {
  return input.actions.flatMap((action) =>
    action.kind === 'tutorial' ? [action.command.step] : [],
  )
}

/** The card on screen: moves on when its goal is met, and ends the lesson after the last one. */
function advanceCard(
  state: GameState,
  tutorial: RunningTutorial,
  card: Card,
  events: readonly GameEvent[],
  input: StepInput,
  tuning: GameTuning,
): GameState {
  const gone = isSubjectGone(state, card.subject)
  const step = SCRIPTS[card.lesson][card.number - 1]
  const met =
    step !== undefined &&
    isGoalMet(step.goal, {
      state,
      events,
      clicked: clickedSteps(input),
      step: card.id,
      subject: card.subject,
      tuning,
    })
  // A last card can remove its subject by meeting its goal, so the goal is checked first.
  const paused = { ...tutorial.waits, pauseSeconds: tuning.tutorial.lessonPauseSeconds }
  if (!met && !gone) {
    // A purchase the player can no longer make closes the lesson unseen; it comes back later.
    const stuck =
      step !== undefined &&
      isPurchase(step.goal) &&
      triggerFor(card.lesson, {
        state,
        before: state,
        events,
        seen: tutorial.seen,
        waits: tutorial.waits,
        tuning,
      }).kind === 'wait'
    return stuck
      ? state.withTutorial({ ...tutorial, card: { kind: 'none' }, waits: paused })
      : state
  }
  const next: TutorialCard = gone ? { kind: 'none' } : cardAt(card.lesson, card.number + 1, card.subject)
  const seen = next.kind === 'none' ? withFinished(tutorial.seen, card.lesson) : tutorial.seen
  const waits = next.kind === 'none' ? paused : tutorial.waits
  return state.withTutorial({ ...tutorial, seen, card: next, waits })
}

/** Marks the lessons the player got through alone: an enemy defeated outside its own lesson. */
function learnAlone(tutorial: RunningTutorial, events: readonly GameEvent[]): RunningTutorial {
  const { seen, card } = tutorial
  const learned = events.flatMap((event): LessonId[] => {
    if (event.kind !== 'enemy-defeated') return []
    return [event.enemyKind === 'troll' ? 'troll' : 'dmca']
  })
  const fresh = [...new Set(learned)].filter(
    (lesson) => !seen.includes(lesson) && !(card.kind === 'step' && card.lesson === lesson),
  )
  return fresh.length === 0 ? tutorial : { ...tutorial, seen: [...seen, ...fresh] }
}

/**
 * With no card: counts the waits, sends the scripted enemies and starts the next lesson due.
 * During the pause after the last lesson only the urgent ones can start.
 */
function lookForLesson(
  state: GameState,
  before: GameState,
  tutorial: RunningTutorial,
  events: readonly GameEvent[],
  input: StepInput,
  tuning: GameTuning,
): GameState {
  const { seen } = tutorial
  const waits = advanceWaits(state, tutorial.waits, input.stepSeconds, tuning)
  const spawned = spawnScripted(state, seen, waits, input, tuning)
  const context: TriggerContext = { state: spawned, before, events, seen, waits, tuning }
  const due =
    waits.pauseSeconds > 0
      ? LESSON_IDS.filter((lesson) => URGENT_LESSONS.includes(lesson))
      : LESSON_IDS
  for (const lesson of due) {
    if (seen.includes(lesson)) continue
    const trigger = triggerFor(lesson, context)
    if (trigger.kind === 'wait') continue
    const card = cardAt(lesson, 1, trigger.subject)
    return spawned.withTutorial({ kind: 'on', seen, waits, card })
  }
  return spawned.withTutorial({ kind: 'on', seen, waits, card: tutorial.card })
}

/**
 * The tutorial after one step of the game, given that step's events and actions. `before` is the
 * state the step started from.
 */
export function advanceTutorial(
  state: GameState,
  before: GameState,
  events: readonly GameEvent[],
  input: StepInput,
  tuning: GameTuning,
): GameState {
  const { tutorial } = state
  if (tutorial.kind === 'off') return state
  const learned = learnAlone(tutorial, events)
  const next = state.withTutorial(learned)
  return learned.card.kind === 'none'
    ? lookForLesson(next, before, learned, events, input, tuning)
    : advanceCard(next, learned, learned.card, events, input, tuning)
}
