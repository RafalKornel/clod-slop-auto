import { describe, expect, it } from 'vitest'
import type { FrameScheduler } from './frame-scheduler'
import { DEFAULT_LOOP_TUNING, createGameLoop } from './game-loop'
import type { GameLoop, LoopTuning } from './game-loop'

function manualScheduler() {
  let next = 1
  const queue = new Map<number, (t: number) => void>()
  const scheduler: FrameScheduler = {
    request(callback) {
      const handle = next
      next += 1
      queue.set(handle, callback)
      return handle
    },
    cancel(handle) {
      queue.delete(handle)
    },
  }
  return {
    scheduler,
    pendingCount: () => queue.size,
    /** Fires every pending callback with the timestamp. */
    tick(timestampMs: number) {
      const callbacks = [...queue.values()]
      queue.clear()
      for (const callback of callbacks) callback(timestampMs)
    },
  }
}

function setup(tuning: LoopTuning = { stepSeconds: 0.01, maxFrameSeconds: 1 }) {
  const manual = manualScheduler()
  const log: string[] = []
  const steps: number[] = []
  const alphas: number[] = []
  const loop = createGameLoop({
    scheduler: manual.scheduler,
    tuning,
    callbacks: {
      step: (seconds) => {
        log.push('step')
        steps.push(seconds)
      },
      render: (alpha) => {
        log.push('render')
        alphas.push(alpha)
      },
    },
  })
  return { ...manual, loop, log, steps, alphas }
}

describe('game loop', () => {
  it('has a 60 Hz default tuning', () => {
    expect(DEFAULT_LOOP_TUNING.stepSeconds).toBeCloseTo(1 / 60)
  })

  it('does nothing until started', () => {
    const { loop, pendingCount } = setup()
    expect(loop.status()).toBe('stopped')
    expect(pendingCount()).toBe(0)
  })

  it('first frame renders without stepping', () => {
    const { loop, tick, log } = setup()
    loop.start()
    tick(1000)
    expect(log).toEqual(['render'])
  })

  it('steps then renders once per frame', () => {
    const { loop, tick, log } = setup()
    loop.start()
    tick(0)
    tick(30)
    expect(log).toEqual(['render', 'step', 'step', 'step', 'render'])
  })

  it('passes the fixed step length and interpolation alpha', () => {
    const { loop, tick, steps, alphas } = setup()
    loop.start()
    tick(0)
    tick(25)
    expect(steps).toEqual([0.01, 0.01])
    expect(alphas[1]).toBeCloseTo(0.5)
  })

  it('clamps huge frame gaps', () => {
    const { loop, tick, steps } = setup({ stepSeconds: 0.1, maxFrameSeconds: 0.3 })
    loop.start()
    tick(0)
    tick(60_000)
    expect(steps).toHaveLength(3)
  })

  it('pause stops stepping and resume does not replay paused time', () => {
    const { loop, tick, log, steps, pendingCount } = setup()
    loop.start()
    tick(0)
    loop.pause()
    expect(loop.status()).toBe('paused')
    expect(pendingCount()).toBe(0)
    tick(5000)
    loop.resume()
    expect(loop.status()).toBe('running')
    log.length = 0
    tick(10_000)
    expect(log).toEqual(['render'])
    tick(10_020)
    expect(steps).toHaveLength(2)
  })

  it('stop cancels the pending frame and allows restart', () => {
    const { loop, tick, log, pendingCount } = setup()
    loop.start()
    loop.stop()
    expect(loop.status()).toBe('stopped')
    expect(pendingCount()).toBe(0)
    tick(100)
    expect(log).toEqual([])
    loop.start()
    expect(pendingCount()).toBe(1)
  })

  it('start twice keeps a single pending frame', () => {
    const { loop, pendingCount } = setup()
    loop.start()
    loop.start()
    expect(pendingCount()).toBe(1)
  })

  it('pause, resume and stop are ignored when stopped', () => {
    const { loop, pendingCount } = setup()
    loop.pause()
    loop.resume()
    loop.stop()
    expect(loop.status()).toBe('stopped')
    expect(pendingCount()).toBe(0)
  })

  it('stopping from inside a step ends the frame without render', () => {
    const manual = manualScheduler()
    const calls: string[] = []
    const holder: { loop: GameLoop | null } = { loop: null }
    const loop = createGameLoop({
      scheduler: manual.scheduler,
      tuning: { stepSeconds: 0.01, maxFrameSeconds: 1 },
      callbacks: {
        step: () => {
          calls.push('step')
          holder.loop?.stop()
        },
        render: () => calls.push('render'),
      },
    })
    holder.loop = loop
    loop.start()
    manual.tick(0)
    calls.length = 0
    manual.tick(50)
    expect(calls).toEqual(['step'])
    expect(manual.pendingCount()).toBe(0)
  })
})
