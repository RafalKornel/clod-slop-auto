import type { ActionSource, GameAction, ScreenToWorld, Vec2, WhipAim } from '../core'
import { ZERO, add, normalize } from '../core'
import { INTERACT_KEYS, MOVE_BINDINGS, WHIP_FACING_KEYS, WHIP_MOUSE_BUTTON } from './bindings'
import { stickDirection } from './touch-stick'

/** What on-screen touch controls feed in. */
export type TouchInput = {
  /** `offset` is the stick's push in radii from its centre. */
  readonly moveStick: (offset: Vec2) => void
  readonly releaseStick: () => void
  /** Whips toward the facing direction, and holds the whip until released. */
  readonly pressTouchWhip: () => void
  readonly releaseTouchWhip: () => void
  readonly pressTouchInteract: () => void
}

export type InputState = ActionSource & TouchInput & {
  readonly keyDown: (code: string) => void
  readonly keyUp: (code: string) => void
  /** `button` follows `MouseEvent.button`; `clientPoint` is in browser client space. */
  readonly mouseDown: (button: number, clientPoint: Vec2) => void
  readonly mouseUp: (button: number) => void
  /** Releases everything held, for example when the window loses focus. */
  readonly releaseAll: () => void
}

/**
 * Pure input logic: tracks held keys, touch controls and pending presses, and turns them into
 * actions. No DOM; events are fed in by `bindInput`.
 */
export function createInputState(screenToWorld: ScreenToWorld): InputState {
  const held = new Set<string>()
  let pendingWhip: WhipAim | null = null
  let pendingInteract = false
  /** The whip mouse button is down. */
  let mouseWhipHeld = false
  /** The on-screen whip button is down. */
  let touchWhipHeld = false
  let stick: Vec2 = ZERO

  function movement(): Vec2 {
    let sum = stick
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
      touchWhipHeld = false
      stick = ZERO
    },
    moveStick(offset) {
      stick = stickDirection(offset)
    },
    releaseStick() {
      stick = ZERO
    },
    pressTouchWhip() {
      pendingWhip = { kind: 'facing' }
      touchWhipHeld = true
    },
    releaseTouchWhip() {
      touchWhipHeld = false
    },
    pressTouchInteract() {
      pendingInteract = true
    },
    takeActions() {
      const actions: GameAction[] = []
      const direction = movement()
      if (direction.x !== 0 || direction.y !== 0) actions.push({ kind: 'move', direction })
      if (pendingWhip !== null) actions.push({ kind: 'whip', aim: pendingWhip })
      if (mouseWhipHeld || touchWhipHeld || WHIP_FACING_KEYS.some((code) => held.has(code))) actions.push({ kind: 'whip-held' })
      if (pendingInteract) actions.push({ kind: 'interact' })
      pendingWhip = null
      pendingInteract = false
      return actions
    },
  }
}
