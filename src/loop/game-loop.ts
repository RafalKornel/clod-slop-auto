import { createAccumulator } from './accumulator'
import type { FrameScheduler } from './frame-scheduler'

export type LoopCallbacks = {
  /** Advance the simulation by exactly `stepSeconds`. Called 0..n times per frame. */
  readonly step: (stepSeconds: number) => void
  /** Draw once per frame. `alpha` (0 to <1) is how far we are between the last two steps. */
  readonly render: (alpha: number) => void
}

export type LoopTuning = {
  /** Fixed step in seconds. */
  readonly stepSeconds: number
  /** Real-time clamp per frame in seconds. */
  readonly maxFrameSeconds: number
}

export type LoopConfig = {
  readonly scheduler: FrameScheduler
  readonly callbacks: LoopCallbacks
  /** Pass `DEFAULT_LOOP_TUNING` for 60 steps per second and a 0.25 s frame clamp. */
  readonly tuning: LoopTuning
}

export type LoopStatus = 'stopped' | 'running' | 'paused'

export type GameLoop = {
  readonly start: () => void
  readonly stop: () => void
  readonly pause: () => void
  readonly resume: () => void
  readonly status: () => LoopStatus
}

export const DEFAULT_LOOP_TUNING: LoopTuning = {
  stepSeconds: 1 / 60,
  maxFrameSeconds: 0.25,
}

type Clock = { readonly kind: 'unset' } | { readonly kind: 'at'; readonly timestampMs: number }

export function createGameLoop(config: LoopConfig): GameLoop {
  const { scheduler, callbacks, tuning } = config
  const { stepSeconds } = tuning
  const accumulator = createAccumulator(tuning)

  let status: LoopStatus = 'stopped'
  let last: Clock = { kind: 'unset' }
  let pending: number | null = null

  const cancelPending = (): void => {
    if (pending !== null) {
      scheduler.cancel(pending)
      pending = null
    }
  }

  const onFrame = (timestampMs: number): void => {
    pending = null
    if (status !== 'running') return
    const frameSeconds = last.kind === 'at' ? (timestampMs - last.timestampMs) / 1000 : 0
    last = { kind: 'at', timestampMs }
    const { steps, alpha } = accumulator.advance(frameSeconds)
    for (let i = 0; i < steps && status === 'running'; i += 1) {
      callbacks.step(stepSeconds)
    }
    if (status !== 'running') return
    callbacks.render(alpha)
    if (status === 'running') pending = scheduler.request(onFrame)
  }

  const run = (): void => {
    status = 'running'
    last = { kind: 'unset' }
    accumulator.reset()
    cancelPending()
    pending = scheduler.request(onFrame)
  }

  return {
    start() {
      if (status === 'stopped') run()
    },
    resume() {
      if (status === 'paused') run()
    },
    pause() {
      if (status !== 'running') return
      status = 'paused'
      cancelPending()
    },
    stop() {
      if (status === 'stopped') return
      status = 'stopped'
      cancelPending()
    },
    status: () => status,
  }
}
