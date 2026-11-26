/**
 * The hitbox debug view is a global flag you can flip in the browser console:
 *
 *   showHitboxes = true     // on
 *   showHitboxes = false    // off
 *
 * It is read every frame, so it switches at once.
 */
declare global {
  interface Window {
    showHitboxes: boolean
  }
}

/** Creates the flag (off) on `target` if it does not exist yet. Call once at start-up. */
export function installHitboxFlag(target: Window): void {
  if (typeof target.showHitboxes !== 'boolean') target.showHitboxes = false
}

/** Whether the console flag is on. False outside a browser. */
export function hitboxesRequested(): boolean {
  return typeof window !== 'undefined' && window.showHitboxes === true
}
