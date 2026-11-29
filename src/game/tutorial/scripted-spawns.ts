import { Troll } from '../../core'
import type {
  ClodActivity,
  Entrance,
  GameState,
  LessonId,
  StepInput,
  TutorialWaits,
} from '../../core'
import { spawnDmcaAgent } from '../dmca-spawner'
import { engageSpot } from '../engage-spot'
import { entranceSpot } from '../entrance-spot'
import { pickVariant } from '../troll-variants'
import type { GameTuning } from '../tuning'

/**
 * Keeps the timed spawns from firing until the player has been taught that enemy: the first one of
 * each kind is the tutorial's own (see `spawnScripted`).
 */
export function holdSpawns(state: GameState, seen: readonly LessonId[], tuning: GameTuning): GameState {
  let next = state
  if (!seen.includes('troll')) {
    next = next.withTrollSchedule({
      ...next.trollSchedule,
      secondsUntilNext: tuning.tutorial.heldTrollSeconds,
    })
  }
  if (!seen.includes('dmca')) {
    next = next.withDmcaSchedule({ secondsUntilNext: tuning.tutorial.heldDmcaSeconds })
  }
  return next
}

function hasTroll(state: GameState): boolean {
  return state.enemies.some((enemy) => enemy.kind === 'troll')
}

/** Whether the scripted DMCA agent could come, wherever the player is. */
function isDmcaDue(state: GameState, tuning: GameTuning): boolean {
  const { progress, office, enemies } = state
  return (
    office.level >= tuning.tutorial.dmcaOfficeLevel &&
    !progress.isCurrentStageDone &&
    progress.completion >= tuning.tutorial.dmcaProgress &&
    !enemies.some((enemy) => enemy.kind === 'dmca-agent')
  )
}

/**
 * The waits after one running step. A wait starts over when its condition breaks; the pause
 * between lessons counts down.
 */
export function advanceWaits(
  state: GameState,
  waits: TutorialWaits,
  stepSeconds: number,
  tuning: GameTuning,
): TutorialWaits {
  const count = (holds: boolean, seconds: number) => (holds ? seconds + stepSeconds : 0)
  const anyClod = (kind: ClodActivity['kind']) =>
    state.clods.some((clod) => clod.activity.kind === kind)
  return {
    dmcaReadySeconds: count(isDmcaDue(state, tuning), waits.dmcaReadySeconds),
    fleeSeconds: count(anyClod('fleeing'), waits.fleeSeconds),
    returnSeconds: count(anyClod('returning'), waits.returnSeconds),
    pauseSeconds: Math.max(0, waits.pauseSeconds - stepSeconds),
  }
}

/** One level 1 troll at the first entrance, walking to the first Clod. */
function spawnTroll(state: GameState, input: StepInput, tuning: GameTuning): GameState {
  const body = tuning.enemies.troll[1]
  const [entrance] = state.office.entrances
  const troll = new Troll({
    id: `enemy-${state.nextEntityNumber}`,
    variant: pickVariant(input.random()),
    level: 1,
    position: state.office.clearSpotNear(
      entranceSpot(entrance, body.radius),
      body.radius,
    ),
    radius: body.radius,
    health: body.maxHealth,
    maxHealth: body.maxHealth,
    push: { kind: 'none' },
    activity: { kind: 'roaming', heading: 0, secondsUntilTurn: 0 },
  })
  const [clod] = state.clods
  const at = clod === undefined ? null : state.office.positionOf(clod)
  if (clod === undefined || at === null) return state.addEnemy(troll)
  const spot = engageSpot(troll, at, body.spamDistance, state.office)
  return state.addEnemy(troll.walkTo(spot, clod.id))
}

/** The entrance furthest up the map: the one on the upper deck, above the TV. */
function topEntrance(state: GameState): Entrance {
  return state.office.entrances.reduce(
    (top: Entrance, entrance) => (entrance.at.y < top.at.y ? entrance : top),
    state.office.entrances[0],
  )
}

/** Whether the player stands far enough below the TV that it is off their screen. */
function isFarBelowTv(state: GameState, tuning: GameTuning): boolean {
  const { bounds } = state.office.tv
  return state.player.position.y - (bounds.y + bounds.height) >= tuning.tutorial.dmcaPlayerBelowTv
}

/**
 * Sends the tutorial's own enemies, once the welcome lesson is done:
 * - a troll when the first stage reaches `trollProgress` (or any later stage);
 * - a DMCA agent above the TV, from office level `dmcaOfficeLevel`, when the player is far below
 *   the TV, or after `dmcaFallbackSeconds` wherever the player is.
 */
export function spawnScripted(
  state: GameState,
  seen: readonly LessonId[],
  waits: TutorialWaits,
  input: StepInput,
  tuning: GameTuning,
): GameState {
  if (!seen.includes('welcome')) return state
  let next = state
  const { progress } = next
  const trollTime =
    progress.completedStages.length > 0 || progress.completion >= tuning.tutorial.trollProgress
  if (!seen.includes('troll') && trollTime && !hasTroll(next)) {
    next = spawnTroll(next, input, tuning)
  }
  const dmcaTime =
    isFarBelowTv(next, tuning) || waits.dmcaReadySeconds >= tuning.tutorial.dmcaFallbackSeconds
  if (!seen.includes('dmca') && dmcaTime && isDmcaDue(next, tuning)) {
    next = spawnDmcaAgent(next, topEntrance(next), tuning)
  }
  return next
}
