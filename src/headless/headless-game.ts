import type { Scene } from '../scenes'
import { buyController } from './control/buy-controller'
import { act } from './control/controller'
import type { Controller } from './control/controller'
import { runController } from './control/run-controller'
import { waitController } from './control/wait-controller'
import { walkController } from './control/walk-controller'
import { whipController } from './control/whip-controller'
import { createRunLog } from './logging/run-log'
import type { RunSink } from './logging/run-sink'
import type { Command } from './protocol/command'
import { MAX_ORDER_SECONDS } from './protocol/decode-command'
import { noticesOf } from './session/notices'
import type { Notice } from './session/notices'
import { observe } from './session/observation'
import type { Observation } from './session/observation'
import { STEP_SECONDS, createSession } from './session/session'
import type { TimeLimit } from './session/session'
import { snapshotOf } from './session/snapshot'
import { summarize } from './session/summarize'

/** What one step of a command produced: the important changes, as they happen. */
export type Progressed = { readonly time: number; readonly notices: readonly Notice[] }

export type HeadlessGame = {
  /**
   * Carries out a command, yielding once per simulated step. Returns the reply data.
   * The command only takes effect as the generator is consumed.
   */
  readonly execute: (command: Command) => Generator<Progressed, object>
  readonly observe: () => Observation
}

export type HeadlessGameConfig = {
  readonly createScene: () => Scene
  readonly seed: number
  readonly limit: TimeLimit
  readonly sink: RunSink
  /** Wall-clock time, for the action log. */
  readonly now: () => string
}

type Order = { readonly controller: Controller; readonly seconds: number }

export function createHeadlessGame(config: HeadlessGameConfig): HeadlessGame {
  const scene = config.createScene()
  const { tuning, interactionRange: range } = scene.config
  let runs = 0

  function start(seed: number) {
    runs += 1
    const session = createSession({ scene, seed, limit: config.limit })
    return { session, log: createRunLog(config.sink, session, runs) }
  }
  let current = start(config.seed)

  /** The controller of a command that takes game time, or null for the others. */
  function orderFor(command: Command): Order | null {
    switch (command.kind) {
      case 'step':
        return { controller: () => act([]), seconds: command.count * STEP_SECONDS }
      case 'run':
        return { controller: () => act([]), seconds: command.seconds }
      case 'wait':
        return { controller: waitController(command), seconds: command.seconds }
      case 'walk':
        return { controller: walkController(command.target, range), seconds: MAX_ORDER_SECONDS }
      case 'whip':
        return { controller: whipController(command, tuning, STEP_SECONDS), seconds: command.seconds }
      case 'buy':
        return { controller: buyController(command.order, range), seconds: MAX_ORDER_SECONDS }
      default:
        return null
    }
  }

  function* play(order: Order): Generator<Progressed, object> {
    const { session, log } = current
    const start = session.time()
    const notices: Notice[] = []
    const steps = runController(session, order.controller, order.seconds)
    let next = steps.next()
    while (!next.done) {
      log.step(next.value)
      const fresh = noticesOf(next.value)
      notices.push(...fresh)
      yield { time: next.value.time, notices: fresh }
      next = steps.next()
    }
    return {
      stop: next.value,
      secondsPlayed: Math.round((session.time() - start) * 100) / 100,
      time: Math.round(session.time() * 100) / 100,
      status: session.status(),
      tokens: session.state().tokens,
      happened: summarize(notices),
    }
  }

  function* reply(command: Command): Generator<Progressed, object> {
    const order = orderFor(command)
    if (order !== null) return yield* play(order)
    switch (command.kind) {
      case 'snapshot':
        return { time: current.session.time(), state: snapshotOf(current.session.state()) }
      case 'observe':
        return observe(current.session, tuning)
      case 'action':
        current.session.queue(command.action)
        return { queued: command.action.kind }
      case 'seed':
        current = start(command.seed)
        return { seed: command.seed }
      case 'reset':
        current = start(current.session.seed)
        return { seed: current.session.seed }
      case 'feedback':
        current.log.feedback(command.text)
        return { saved: true }
      default:
        return { ok: true }
    }
  }

  return {
    *execute(command) {
      const timeStart = current.session.time()
      const tokensBefore = current.session.state().tokens
      const result = yield* reply(command)
      const isRead = command.kind === 'snapshot' || command.kind === 'observe'
      // `seed` and `reset` are logged to the run they start.
      current.log.action({
        wallTime: config.now(),
        timeStart,
        timeEnd: current.session.time(),
        tokensBefore,
        tokensAfter: current.session.state().tokens,
        command,
        // A read's reply is the state itself, which the samples already cover.
        result: isRead ? {} : result,
      })
      current.log.flush()
      return result
    },
    observe: () => observe(current.session, tuning),
  }
}

/** Runs a command to its end without watching its steps. */
export function finish(steps: Generator<Progressed, object>): object {
  let next = steps.next()
  while (!next.done) next = steps.next()
  return next.value
}
