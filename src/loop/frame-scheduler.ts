/** Handle for a pending frame request. Opaque to the loop. */
export type FrameHandle = number

/**
 * Port for "call me on the next frame". The browser adapter wraps
 * `requestAnimationFrame`; tests pass a manual one.
 * The callback receives a timestamp in milliseconds from a monotonic clock.
 */
export type FrameScheduler = {
  readonly request: (callback: (timestampMs: number) => void) => FrameHandle
  readonly cancel: (handle: FrameHandle) => void
}
