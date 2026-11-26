import { isBoundKey } from './bindings'
import type { InputState } from './input-state'

/**
 * Thin DOM adapter: attaches browser listeners that feed `state`.
 * Keyboard and blur listen on `target` (the window); clicks on `canvas`.
 * Returns a function that removes the listeners.
 */
export function bindInput(target: Window, canvas: HTMLElement, state: InputState): () => void {
  const onKeyDown = (event: KeyboardEvent): void => {
    if (isBoundKey(event.code)) event.preventDefault()
    state.keyDown(event.code)
  }
  const onKeyUp = (event: KeyboardEvent): void => state.keyUp(event.code)
  const onBlur = (): void => state.releaseAll()
  const onMouseDown = (event: MouseEvent): void =>
    state.mouseDown(event.button, { x: event.clientX, y: event.clientY })

  target.addEventListener('keydown', onKeyDown)
  target.addEventListener('keyup', onKeyUp)
  target.addEventListener('blur', onBlur)
  canvas.addEventListener('mousedown', onMouseDown)

  return () => {
    target.removeEventListener('keydown', onKeyDown)
    target.removeEventListener('keyup', onKeyUp)
    target.removeEventListener('blur', onBlur)
    canvas.removeEventListener('mousedown', onMouseDown)
  }
}
