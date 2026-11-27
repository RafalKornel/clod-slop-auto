import type { GameEvent } from '../../core'
import { STEP_SECONDS } from '../session/session'
import type { Session, StepRecord } from '../session/session'
import type { Controller, Stop } from './controller'

/**
 * Plays a controller for at most `seconds` of game time, yielding every step so the caller can
 * watch or pace the run. Returns why it stopped.
 */
export function* runController(
  session: Session,
  controller: Controller,
  seconds: number,
): Generator<StepRecord, Stop> {
  const maxSteps = Math.round(seconds / STEP_SECONDS)
  let lastEvents: readonly GameEvent[] = []
  for (let steps = 0; ; steps += 1) {
    const status = session.status()
    // A command that ran to its end reports that, even if the run ended with it.
    const decision = controller(session.state(), lastEvents)
    if (decision.kind === 'done') return decision.stop
    if (status !== 'running') return { reason: 'run-over', detail: status }
    if (steps >= maxSteps) return { reason: 'duration-elapsed', detail: '' }
    const record = session.step(decision.actions)
    lastEvents = record.events
    yield record
  }
}
