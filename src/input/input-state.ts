import type { ActionSource, GameAction, ScreenToWorld, Vec2, WhipAim } from '../core'
import { ZERO, add, normalize } from '../core'
import { INTERACT_KEYS, MOVE_BINDINGS, WHIP_FACING_KEYS, WHIP_MOUSE_BUTTON } from './bindings'

export type InputState = ActionSource & {
  readonly keyDown: (code: string) => void
  readonly keyUp: (code: string) => void
  /** `button` follows `MouseEvent.button`; `clientPoint` is in browser client space. */
  readonly mouseDown: (button: number, clientPoint: Vec2) => void
  readonly mouseUp: (button: number) => void
  /** Releases everything held, for example when the window loses focus. */
  readonly releaseAll: () => void
}

/**
 * Pure input logic: tracks held keys and pending presses, and turns them into
 * actions. No DOM; events are fed in by `bindInput`.
 */
export function createInputState(screenToWorld: ScreenToWorld): InputState {
  const held = new Set<string>()
  let pendingWhip: WhipAim | null = null
  let pendingInteract = false
  /** The whip mouse button is down. */
  let mouseWhipHeld = false

  function movement(): Vec2 {
    let sum = ZERO
    for (const code of held) {
      const direction = MOVE_BINDINGS[code]
      if (direction !== undefined) sum = add(sum, direction)
    }
    return normalize(sum)
  }

  return {
    keyDown(code) {
      // One-off presses ignore auto-repeat: a key already held does not fire again.
      if (held.has(code)) return
      held.add(code)
      if (WHIP_FACING_KEYS.includes(code)) pendingWhip = { kind: 'facing' }
      if (INTERACT_KEYS.includes(code)) pendingInteract = true
    },
    keyUp(code) {
      held.delete(code)
    },
    mouseDown(button, clientPoint) {
      if (button !== WHIP_MOUSE_BUTTON) return
      pendingWhip = { kind: 'point', target: screenToWorld(clientPoint) }
      mouseWhipHeld = true
    },
    mouseUp(button) {
      if (button === WHIP_MOUSE_BUTTON) mouseWhipHeld = false
    },
    releaseAll() {
      held.clear()
      mouseWhipHeld = false
    },
    takeActions() {
      const actions: GameAction[] = []
      const direction = movement()
      if (direction.x !== 0 || direction.y !== 0) actions.push({ kind: 'move', direction })
      if (pendingWhip !== null) actions.push({ kind: 'whip', aim: pendingWhip })
      if (mouseWhipHeld || WHIP_FACING_KEYS.some((code) => held.has(code))) actions.push({ kind: 'whip-held' })
      if (pendingInteract) actions.push({ kind: 'interact' })
      pendingWhip = null
      pendingInteract = false
      return actions
    },
  }
}
