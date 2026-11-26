import type { Vec2 } from '../core'

/** Key bindings use `KeyboardEvent.code`, so they follow key position, not layout. */
export const MOVE_BINDINGS: Readonly<Record<string, Vec2>> = {
  KeyW: { x: 0, y: -1 },
  ArrowUp: { x: 0, y: -1 },
  KeyS: { x: 0, y: 1 },
  ArrowDown: { x: 0, y: 1 },
  KeyA: { x: -1, y: 0 },
  ArrowLeft: { x: -1, y: 0 },
  KeyD: { x: 1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
}

/** Whips toward the facing direction. */
export const WHIP_FACING_KEYS: readonly string[] = ['Space']

/** Interacts with the nearest interactable. */
export const INTERACT_KEYS: readonly string[] = ['KeyE']

/** Mouse button that whips toward the pointer (0 is the primary button). */
export const WHIP_MOUSE_BUTTON = 0

/** Codes the browser should not handle itself (page scroll, button activation). */
export function isBoundKey(code: string): boolean {
  return (
    code in MOVE_BINDINGS || WHIP_FACING_KEYS.includes(code) || INTERACT_KEYS.includes(code)
  )
}
