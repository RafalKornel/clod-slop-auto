import { canUpgradeClod, formatAmount, nearestInteractable } from '../../core'
import type {
  Clod,
  EnemyKind,
  GameEvent,
  GameState,
  Interactable,
  LessonId,
  TutorialSubject,
  TutorialWaits,
  Vec2,
} from '../../core'
import type { GameTuning } from '../tuning'
import { isAnyAgentNearTv } from '../near-tv'
import { canCharge, hasAutoAttack, hasBackhand } from '../whip-moves'

export type TriggerContext = {
  readonly state: GameState
  /** The state before this step, which still has what the step removed. */
  readonly before: GameState
  /** The events of this step. */
  readonly events: readonly GameEvent[]
  /** The lessons already finished. */
  readonly seen: readonly LessonId[]
  readonly waits: TutorialWaits
  readonly tuning: GameTuning
}

/** Whether a lesson can start now, and what it is about. */
export type Trigger =
  | { readonly kind: 'wait' }
  | { readonly kind: 'start'; readonly subject: TutorialSubject }

const WAIT: Trigger = { kind: 'wait' }
const START: Trigger = { kind: 'start', subject: { kind: 'none' } }

function when(condition: boolean): Trigger {
  return condition ? START : WAIT
}

function aboutClod(clod: Clod | undefined): Trigger {
  return clod === undefined ? WAIT : { kind: 'start', subject: { kind: 'clod', clodId: clod.id } }
}

/**
 * The enemy lesson starts once an enemy of `kind` is `ready` (it has done its damage for a while),
 * or at once when the player already hit it.
 */
function aboutEnemy(context: TriggerContext, kind: EnemyKind, ready: boolean): Trigger {
  const enemies = context.state.enemies.filter((enemy) => enemy.kind === kind)
  const hit = context.events.some((event) => event.kind === 'enemy-hit' && event.enemyKind === kind)
  const enemy = enemies.find((candidate) => candidate.activity.kind === 'spamming') ?? enemies[0]
  if (enemy === undefined || !(ready || hit)) return WAIT
  return { kind: 'start', subject: { kind: 'enemy', enemyId: enemy.id } }
}

function near(context: TriggerContext, kind: Interactable['kind']): boolean {
  const { state, tuning } = context
  return nearestInteractable(state, tuning.interaction.range)?.kind === kind
}

/** Whether the first stage has reached `completion`, or is already finished. */
function reachedInFirstStage({ state }: TriggerContext, completion: number): boolean {
  const { progress } = state
  return progress.completedStages.length > 0 || progress.completion >= completion
}

/** Whether the first stage is finished and the stage after it has reached `completion`. */
function reachedAfterFirstStage({ state }: TriggerContext, completion: number): boolean {
  const { completedStages, completion: now } = state.progress
  return completedStages.length > 1 || (completedStages.length === 1 && now >= completion)
}

/** The first enemy this step defeated that paid tokens, and where it stood. */
function paidReward({ before, state, events }: TriggerContext): Trigger {
  for (const event of events) {
    if (event.kind !== 'enemy-defeated' || event.tokensEarned <= 0) continue
    const enemy = before.enemyById(event.enemyId) ?? state.enemyById(event.enemyId)
    if (enemy === null) continue
    return aboutNumber(enemy.position, `+${formatAmount(event.tokensEarned)} T`, 'tokens')
  }
  return WAIT
}

function aboutNumber(at: Vec2, text: string, tone: 'tokens' | 'damage'): Trigger {
  return { kind: 'start', subject: { kind: 'number', at, text, tone } }
}

/** The number of one event, when it is a critical hit of the player's own whip. */
function criticalNumber({ before, state }: TriggerContext, event: GameEvent): Trigger {
  switch (event.kind) {
    case 'clod-whipped': {
      const clod = before.clodById(event.clodId) ?? state.clodById(event.clodId)
      const at = clod === null ? null : state.office.positionOf(clod)
      if (!event.tokensCritical || event.tokensEarned <= 0 || at === null) return WAIT
      return aboutNumber(at, `+${formatAmount(event.tokensEarned)}!`, 'tokens')
    }
    case 'subagent-whipped': {
      const subagent = before.subagents.find((candidate) => candidate.id === event.subagentId)
      if (!event.critical || subagent === undefined) return WAIT
      return aboutNumber(subagent.position, `+${formatAmount(event.tokensEarned)}!`, 'tokens')
    }
    case 'enemy-hit': {
      const enemy = before.enemyById(event.enemyId) ?? state.enemyById(event.enemyId)
      if (!event.critical || enemy === null) return WAIT
      return aboutNumber(enemy.position, `-${event.damage}!`, 'damage')
    }
    default:
      return WAIT
  }
}

/** The first critical hit of this step. */
function criticalHit(context: TriggerContext): Trigger {
  for (const event of context.events) {
    const trigger = criticalNumber(context, event)
    if (trigger.kind === 'start') return trigger
  }
  return WAIT
}

function upgradableClod({ state }: TriggerContext): Clod | undefined {
  return state.clods.find((clod) => canUpgradeClod(state, clod))
}

function emptyDesk({ state }: TriggerContext): Trigger {
  if (state.tokens < state.shop.clodPrice) return WAIT
  const occupied = new Set(state.clods.map((clod) => clod.deskId))
  const desk = state.office.desks.find((candidate) => !occupied.has(candidate.id))
  return desk === undefined ? WAIT : { kind: 'start', subject: { kind: 'desk', deskId: desk.id } }
}

/** A lesson that would distract from a fight waits until no enemy is in the office. */
function inPeace(trigger: (context: TriggerContext) => Trigger) {
  return (context: TriggerContext): Trigger =>
    context.state.enemies.length > 0 ? WAIT : trigger(context)
}

const TRIGGERS: Readonly<Record<LessonId, (context: TriggerContext) => Trigger>> = {
  welcome: ({ state }) => aboutClod(state.clods[0]),
  flee: ({ state, waits, tuning }) =>
    waits.fleeSeconds < tuning.tutorial.fleeLessonSeconds
      ? WAIT
      : aboutClod(state.clods.find((clod) => clod.activity.kind === 'fleeing')),
  // Only after the first part: a Clod caught before that lesson started teaches nothing yet.
  'flee-return': ({ state, seen, waits, tuning }) =>
    !seen.includes('flee') || waits.returnSeconds < tuning.tutorial.returnLessonSeconds
      ? WAIT
      : aboutClod(state.clods.find((clod) => clod.activity.kind === 'returning')),
  troll: (context) => aboutEnemy(context, 'troll', true),
  dmca: (context) =>
    aboutEnemy(context, 'dmca-agent', isAnyAgentNearTv(context.state, context.tuning)),
  frenzy: inPeace(({ state }) => aboutClod(state.clods.find((clod) => clod.isFrenzied))),
  subagent: inPeace(({ state }) => {
    const [subagent] = state.subagents
    return subagent === undefined
      ? WAIT
      : { kind: 'start', subject: { kind: 'subagent', subagentId: subagent.id } }
  }),
  rotate: ({ state }) => (state.clods.length < 2 ? WAIT : aboutClod(state.clods.at(-1))),
  'enemy-down': paidReward,
  repel: ({ events }) => when(events.some((event) => event.kind === 'player-repelled')),
  critical: (context) =>
    reachedInFirstStage(context, context.tuning.tutorial.criticalProgress)
      ? criticalHit(context)
      : WAIT,
  // With the auto attack the backhand chains by itself, so there is nothing left to try.
  backhand: ({ state, tuning }) =>
    when(
      hasBackhand(state.player.whipLevel, tuning.whip) &&
        !hasAutoAttack(state.player.whipLevel, tuning.whip),
    ),
  charge: ({ state, tuning }) => when(canCharge(state.player.whipLevel, tuning.whip)),
  overcharge: ({ state, tuning }) =>
    when(state.player.whipLevel >= tuning.whip.charge.overcharged.unlockLevel),
  'auto-attack': ({ state, tuning }) =>
    when(hasAutoAttack(state.player.whipLevel, tuning.whip)),
  'upgrade-clod': inPeace((context) =>
    reachedAfterFirstStage(context, context.tuning.tutorial.clodUpgradeProgress)
      ? aboutClod(upgradableClod(context))
      : WAIT,
  ),
  'office-upgrade': inPeace((context) => {
    const { state, tuning } = context
    const offer = state.shop.officeUpgrade
    return when(
      reachedAfterFirstStage(context, tuning.tutorial.houseUpgradeProgress) &&
        offer.kind === 'available' &&
        state.tokens >= offer.price,
    )
  }),
  'buy-clod': inPeace(emptyDesk),
  'whip-upgrade': inPeace((context) => {
    const { state, tuning } = context
    const offer = state.shop.whipUpgrade
    return when(
      reachedAfterFirstStage(context, tuning.tutorial.houseUpgradeProgress) &&
        offer.kind === 'available' &&
        state.tokens >= offer.price,
    )
  }),
  tv: inPeace((context) =>
    when(reachedInFirstStage(context, context.tuning.tutorial.tvLessonProgress)),
  ),
  jayson: (context) => when(near(context, 'jayson')),
  'drum-kit': (context) => when(near(context, 'drum-kit')),
}

export function triggerFor(lesson: LessonId, context: TriggerContext): Trigger {
  return TRIGGERS[lesson](context)
}
