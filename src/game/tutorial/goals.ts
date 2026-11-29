import { nearestInteractable } from '../../core'
import type { GameEvent, GameState, TutorialStepId, TutorialSubject } from '../../core'
import { withinRange } from '../interaction'
import type { GameTuning } from '../tuning'
import type { Goal } from './script'

export type GoalContext = {
  readonly state: GameState
  /** The events of this step. */
  readonly events: readonly GameEvent[]
  /** The card the player clicked past this step, if any. */
  readonly clicked: readonly TutorialStepId[]
  readonly step: TutorialStepId
  readonly subject: TutorialSubject
  readonly tuning: GameTuning
}

function isAtClod({ state, subject, tuning }: GoalContext): boolean {
  if (subject.kind !== 'clod') return false
  const clod = state.clodById(subject.clodId)
  const desk = clod === null ? null : state.office.deskById(clod.deskId)
  return desk !== null && withinRange(state, desk.bounds, tuning.interaction.range)
}

/** Whether the player did what the card asks for, during this step. */
export function isGoalMet(goal: Goal, context: GoalContext): boolean {
  const { events, subject } = context
  const happened = (matches: (event: GameEvent) => boolean) => events.some(matches)
  switch (goal.kind) {
    case 'next':
      return context.clicked.includes(context.step)
    case 'walk-to-clod':
      return isAtClod(context)
    case 'walk-to-tv':
      return nearestInteractable(context.state, context.tuning.interaction.range)?.kind === 'tv'
    case 'whip-clod':
      return happened(
        (event) =>
          event.kind === 'clod-whipped' && subject.kind === 'clod' && event.clodId === subject.clodId,
      )
    case 'whip-subagent':
      return happened((event) => event.kind === 'subagent-whipped')
    case 'hit':
      return happened((event) => event.kind === 'enemy-hit' && event.enemyKind === goal.enemyKind)
    case 'upgrade-office':
      return happened((event) => event.kind === 'office-upgraded')
    case 'upgrade-clod':
      return happened((event) => event.kind === 'clod-upgraded')
    case 'buy-clod':
      return happened((event) => event.kind === 'clod-purchased')
    case 'upgrade-whip':
      return happened((event) => event.kind === 'whip-upgraded')
    case 'backhand':
      return happened((event) => event.kind === 'whip-cracked' && event.direction === -1)
    case 'spin':
      return happened((event) => event.kind === 'whip-spun')
    case 'long-spin':
      return happened((event) => event.kind === 'whip-spun' && event.power === 'overcharged')
  }
}

/** Whether what the lesson is about is no longer in the office. */
export function isSubjectGone(state: GameState, subject: TutorialSubject): boolean {
  switch (subject.kind) {
    case 'none':
    case 'number':
      return false
    case 'clod':
      return state.clodById(subject.clodId) === null
    case 'enemy':
      return state.enemyById(subject.enemyId) === null
    case 'subagent':
      return !state.subagents.some((subagent) => subagent.id === subject.subagentId)
    case 'desk':
      return state.office.deskById(subject.deskId) === null
  }
}
