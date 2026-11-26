import type { FrameScheduler } from '../loop'

/** `requestAnimationFrame` adapter for the loop's `FrameScheduler` port. */
export function createBrowserFrameScheduler(target: Window): FrameScheduler {
  return {
    request: (callback) => target.requestAnimationFrame(callback),
    cancel: (handle) => {
      target.cancelAnimationFrame(handle)
    },
  }
}
