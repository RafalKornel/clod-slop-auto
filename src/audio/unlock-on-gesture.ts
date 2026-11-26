/** The slice of `window` / `document` we need, so tests can pass a fake. */
export type GestureTarget = {
  readonly addEventListener: (type: string, listener: () => void) => void
  readonly removeEventListener: (type: string, listener: () => void) => void
}

const GESTURE_EVENTS = ['pointerdown', 'keydown', 'touchstart'] as const

/**
 * Browsers keep audio locked until a user gesture. Calls `unlock` on the first
 * gesture, then removes its listeners. Returns a function that removes them early.
 */
export function attachUnlockOnGesture(target: GestureTarget, unlock: () => void): () => void {
  function detach(): void {
    for (const type of GESTURE_EVENTS) target.removeEventListener(type, onGesture)
  }
  function onGesture(): void {
    detach()
    unlock()
  }
  for (const type of GESTURE_EVENTS) target.addEventListener(type, onGesture)
  return detach
}
