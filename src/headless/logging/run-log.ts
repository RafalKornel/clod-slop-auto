import type { GameEvent, GameState } from '../../core'
import { STEP_SECONDS } from '../session/session'
import type { Session, StepRecord } from '../session/session'
import { purchasePrice } from './purchase-price'
import type { RunSink } from './run-sink'

/** Seconds of game time between two state samples. */
export const SAMPLE_SECONDS = 5

/** Tokens earned so far by source. `income` is the steady income, before rounding to whole tokens. */
export type Earned = {
  readonly clodHits: number
  readonly subagentHits: number
  readonly enemies: number
  readonly income: number
}

function earnedWith(earned: Earned, event: GameEvent): Earned {
  switch (event.kind) {
    case 'clod-whipped':
      return { ...earned, clodHits: earned.clodHits + event.tokensEarned }
    case 'subagent-whipped':
      return { ...earned, subagentHits: earned.subagentHits + event.tokensEarned }
    case 'enemy-defeated':
      return { ...earned, enemies: earned.enemies + event.tokensEarned }
    case 'clod-income':
      return { ...earned, income: earned.income + event.tokens }
    default:
      return earned
  }
}

function sample(state: GameState) {
  const tiers = { free: 0, pro: 0, max: 0, ultra: 0, mythical: 0, agi: 0 }
  for (const clod of state.clods) tiers[clod.tier] += 1
  return {
    tokens: state.tokens,
    stage: state.progress.stage,
    stageCompletion: state.progress.completion,
    stagesDone: state.progress.completedStages.length,
    officeLevel: state.office.level,
    whipLevel: state.player.whipLevel,
    desks: state.office.desks.length,
    clods: state.clods.length,
    clodsWorking: state.clods.filter((clod) => clod.isWorking).length,
    tiers,
    enemies: state.enemies.length,
    subagents: state.subagents.length,
  }
}

/** One command as the player issued it, and what it did. */
export type ActionEntry = {
  readonly wallTime: string
  readonly timeStart: number
  readonly timeEnd: number
  readonly tokensBefore: number
  readonly tokensAfter: number
  readonly command: object
  readonly result: object
}

/** The log of one session: every command and event, and samples of the state over game time. */
export type RunLog = {
  readonly step: (record: StepRecord) => void
  readonly action: (entry: ActionEntry) => void
  readonly feedback: (text: string) => void
  /** Writes the buffered lines and the summary. */
  readonly flush: () => void
}

/**
 * `run` numbers the sessions of one log (a `reset` or `seed` command starts the next one). Steady
 * income happens every step, so it is not logged as events: samples carry its running total.
 */
export function createRunLog(sink: RunSink, session: Session, run: number): RunLog {
  const sampleEvery = Math.round(SAMPLE_SECONDS / STEP_SECONDS)
  let earned: Earned = { clodHits: 0, subagentHits: 0, enemies: 0, income: 0 }
  let spent = 0
  let actions = 0
  let steps = 0
  let events: object[] = []
  let samples: object[] = []

  const stamp = () => ({ run, t: Math.round(session.time() * 1000) / 1000 })
  const snapshot = () => ({ ...stamp(), ...sample(session.state()), earned, spent })

  const flush = (): void => {
    sink.append('events', events)
    sink.append('samples', samples)
    events = []
    samples = []
    sink.summary({ seed: session.seed, status: session.status(), actions, final: snapshot() })
  }

  samples.push(snapshot())
  flush()

  return {
    step(record) {
      steps += 1
      for (const event of record.events) {
        earned = earnedWith(earned, event)
        if (event.kind === 'clod-income') continue
        const price = purchasePrice(event, record.previous)
        spent += price
        events.push({
          ...stamp(),
          tokens: record.current.tokens,
          ...(price > 0 ? { price } : {}),
          event,
        })
      }
      if (steps % sampleEvery === 0) samples.push(snapshot())
    },
    action(entry) {
      actions += 1
      sink.append('actions', [{ run, seq: actions, ...entry }])
    },
    feedback(text) {
      sink.append('feedback', [{ ...stamp(), text }])
    },
    flush,
  }
}
