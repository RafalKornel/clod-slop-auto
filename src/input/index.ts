/** Keyboard, mouse and touch controls mapped to game actions. Imports only `core`. */
export { INTERACT_KEYS, MOVE_BINDINGS, WHIP_FACING_KEYS, WHIP_MOUSE_BUTTON } from './bindings'
export { bindInput } from './dom-binding'
export { createInputState } from './input-state'
export type { InputState, TouchInput } from './input-state'
export { STICK_DEAD_ZONE, stickDirection } from './touch-stick'
export { createDomHandlers, isTextEntryTarget } from './dom-handlers'
export type { DomHandlers, KeyEventLike, MouseEventLike } from './dom-handlers'
