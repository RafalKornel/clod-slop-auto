/** Keyboard and mouse mapped to game actions. Imports only `core`. */
export { INTERACT_KEYS, MOVE_BINDINGS, WHIP_FACING_KEYS, WHIP_MOUSE_BUTTON } from './bindings'
export { bindInput } from './dom-binding'
export { createInputState } from './input-state'
export type { InputState } from './input-state'
export { createDomHandlers, isTextEntryTarget } from './dom-handlers'
export type { DomHandlers, KeyEventLike, MouseEventLike } from './dom-handlers'
