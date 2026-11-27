import { STAGE_MILESTONES, STAGE_ORDER, clamp, nextStage } from '../core'
import type {
  Clod,
  ClodId,
  GameEvent,
  GameState,
  ProgressTick,
  RandomSource,
  StepResult,
} from '../core'
import { rollCritical, tierSteps } from './critical'
import type { OfficeLevels } from './office-levels'
import { withOfficeOffer } from './office-offer'
import type { Rule } from './step-result'
import { subagentTokensPerSecond } from './subagent-rate'
import type { GameTuning } from './tuning'

/** A tick this close to its length still counts as complete, so float error never drops a tick. */
const TICK_EPSILON = 1e-9

/** The tick of a Clod that has none in progress. */
const NO_TICK: ProgressTick = { seconds: 0, share: 0 }

/** Completing a stage unlocks the next office level (capped at the last one). */
function unlockOfficeLevel(
  state: GameState,
  tuning: GameTuning,
  levels: OfficeLevels,
): GameState {
  const unlocked = Math.min(
    levels.length,
    Math.max(
      state.shop.unlockedOfficeLevel,
      STAGE_ORDER.indexOf(state.progress.stage) + 2,
    ),
  )
  return withOfficeOffer(
    state.withShop(state.shop.withUnlockedOfficeLevel(unlocked)),
    tuning.office,
    levels.length,
  )
}

/** Every Clod with no progress tick in progress. */
export function resetProgressTicks(state: GameState): GameState {
  return state.withClods(state.clods.map((clod) => clod.withProgressTick(NO_TICK)))
}

/**
 * Adds `gain` (a share of the stage) to the current, unfinished stage. Milestones and stage
 * events fire when crossed. Completing the stage starts the next one at once, resets every
 * Clod's tick and unlocks the next office level.
 */
export function advanceStage(
  state: GameState,
  gain: number,
  tuning: GameTuning,
  levels: OfficeLevels,
): StepResult {
  const { progress } = state
  const { stage, completion: before } = progress
  const after = clamp(before + gain, 0, 1)
  const events: GameEvent[] = []
  for (const milestone of STAGE_MILESTONES[stage]) {
    if (before < milestone.reachedAt && after >= milestone.reachedAt) {
      events.push({ kind: 'milestone-reached', milestoneId: milestone.id })
    }
  }
  if (after < 1) {
    return { state: state.withProgress(progress.withCompletion(after)), events }
  }
  events.push({ kind: 'stage-completed', stage })
  const next = nextStage(stage)
  const completed = progress.completeStage(next)
  if (next.kind === 'next') events.push({ kind: 'stage-started', stage: next.stage })
  // Every tick starts again with the new stage. Unlock from the completed stage's index, then move on.
  const unlocked = unlockOfficeLevel(resetProgressTicks(state), tuning, levels)
  return { state: unlocked.withProgress(completed), events }
}

/** What one working Clod's step did to its progress tick. */
type TickStep = {
  readonly clod: Clod
  /** The completed tick (share including any bonus), or null while the tick is still running. */
  readonly completed: { readonly share: number; readonly critical: boolean } | null
  /** The critical bonus added to the stage this step, as a share of the stage (0 if none). */
  readonly bonus: number
}

/**
 * One working Clod's step: its tick gains `stepSeconds` and its step share. When the tick is
 * full, it rolls for a critical (scaled by its tier) once. A critical adds the bonus, which
 * is the tick's share times (multiplier - 1), and the tick completes and starts again at zero.
 */
function advanceTick(
  clod: Clod,
  stepShare: number,
  stepSeconds: number,
  tuning: GameTuning,
  random: RandomSource,
): TickStep {
  const seconds = clod.progressTick.seconds + stepSeconds
  const share = clod.progressTick.share + stepShare
  if (seconds < tuning.progress.tickSeconds - TICK_EPSILON) {
    return { clod: clod.withProgressTick({ seconds, share }), completed: null, bonus: 0 }
  }
  const roll = rollCritical(
    tuning.critical.progress,
    tuning.critical.tierMod,
    tierSteps(clod.tier),
    random,
  )
  const bonus = share * (roll.multiplier - 1)
  return {
    clod: clod.withProgressTick(NO_TICK),
    completed: { share: share + bonus, critical: roll.critical },
    bonus,
  }
}

/**
 * Working Clods advance the stage every step, and report it once per progress tick (see
 * `advanceTick`) as `clod-progressed`. A Clod's subagents speed it up in proportion to the
 * steady tokens they add to its own (frenzy does not count). Milestones and stage events fire
 * when crossed. Completing a stage starts the next one at once (events: milestones,
 * `stage-completed`, `stage-started`), resets every Clod's tick, and unlocks the next office
 * level. After the last stage the game is won: completion stays at 1 and nothing more fires.
 */
export function createProgressRule(tuning: GameTuning, levels: OfficeLevels): Rule {
  return (state, input) => {
    const { progress } = state
    const { stage } = progress
    if (progress.isCurrentStageDone) return { state, events: [] }
    if (!state.clods.some((clod) => clod.isWorking)) return { state, events: [] }
    let gain = 0
    let bonus = 0
    const ticks: { readonly clodId: ClodId; readonly share: number; readonly critical: boolean }[] = []
    const clods = state.clods.map((clod) => {
      if (!clod.isWorking) return clod
      // Each working Clod contributes its tier's work speed to the stage this step,
      // raised by its subagents' share of extra income.
      const tier = tuning.tiers[clod.tier]
      const subagentBoost =
        1 + subagentTokensPerSecond(state, clod.id, tuning) / tier.tokensPerSecond
      const stepShare =
        (tier.workSpeed *
          subagentBoost *
          tuning.progress.perWorkingClodPerSecond *
          input.stepSeconds) /
        tuning.progress.stageWork[stage]
      gain += stepShare
      const step = advanceTick(clod, stepShare, input.stepSeconds, tuning, input.random)
      bonus += step.bonus
      if (step.completed !== null) {
        ticks.push({ clodId: clod.id, ...step.completed })
      }
      return step.clod
    })
    const advanced = advanceStage(state.withClods(clods), gain + bonus, tuning, levels)
    const tickEvents: GameEvent[] = ticks.map(({ clodId, share, critical }) => ({
      kind: 'clod-progressed',
      clodId,
      share,
      critical,
    }))
    return { state: advanced.state, events: [...tickEvents, ...advanced.events] }
  }
}
