import { isBoundKey } from './bindings'
import type { InputState } from './input-state'

/** The parts of a `KeyboardEvent` the handlers read, so tests need no DOM. */
export type KeyEventLike = {
  readonly code: string
  readonly target: EventTarget | null
  readonly preventDefault: () => void
}

/** The parts of a `MouseEvent` the handlers read. */
export type MouseEventLike = {
  readonly button: number
  readonly clientX: number
  readonly clientY: number
}

export type DomHandlers = {
  readonly keyDown: (event: KeyEventLike) => void
  readonly keyUp: (event: KeyEventLike) => void
  readonly mouseDown: (event: MouseEventLike) => void
  readonly mouseUp: (event: MouseEventLike) => void
  readonly mouseMove: (event: MouseEventLike) => void
  readonly mouseLeave: () => void
  readonly blur: () => void
}

/** `<input type>` values that do not take typed text (Space or arrows act on them differently). */
const NON_TEXT_INPUT_TYPES: readonly string[] = [
  'button',
  'checkbox',
  'color',
  'file',
  'image',
  'radio',
  'range',
  'reset',
  'submit',
]

/**
 * True when typing goes to a text field, so game keys must be left alone.
 * Buttons, checkboxes and similar inputs do not count; selects do (arrow keys).
 */
export function isTextEntryTarget(target: EventTarget | null): boolean {
  if (target === null) return false
  if ('isContentEditable' in target && target.isContentEditable === true) return true
  if (!('tagName' in target) || typeof target.tagName !== 'string') return false
  const tag = target.tagName.toUpperCase()
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true
  if (tag !== 'INPUT') return false
  const type = 'type' in target && typeof target.type === 'string' ? target.type.toLowerCase() : ''
  return !NON_TEXT_INPUT_TYPES.includes(type)
}

/**
 * Pure event handlers that feed `state`. Key presses are ignored (and not
 * prevented) while a text field has focus; key releases always go through so
 * nothing stays held.
 */
export function createDomHandlers(state: InputState): DomHandlers {
  return {
    keyDown(event) {
      if (isTextEntryTarget(event.target)) return
      if (isBoundKey(event.code)) event.preventDefault()
      state.keyDown(event.code)
    },
    keyUp(event) {
      state.keyUp(event.code)
    },
    mouseDown(event) {
      state.mouseDown(event.button, { x: event.clientX, y: event.clientY })
    },
    mouseUp(event) {
      state.mouseUp(event.button)
    },
    mouseMove(event) {
      state.mouseMove({ x: event.clientX, y: event.clientY })
    },
    mouseLeave() {
      state.mouseLeave()
    },
    blur() {
      state.releaseAll()
    },
  }
}
