import { createDomHandlers } from './dom-handlers'
import type { InputState } from './input-state'

/**
 * Thin DOM adapter: attaches browser listeners that feed `state`.
 * Keyboard and blur listen on `target` (the window); mouse presses only on `canvas`,
 * so clicks on HUD panels (which sit above it) never whip. Mouse releases listen on
 * the window, so letting go outside the canvas still ends a held whip.
 * Returns a function that removes the listeners.
 */
export function bindInput(target: Window, canvas: HTMLElement, state: InputState): () => void {
  const handlers = createDomHandlers(state)

  target.addEventListener('keydown', handlers.keyDown)
  target.addEventListener('keyup', handlers.keyUp)
  target.addEventListener('blur', handlers.blur)
  canvas.addEventListener('mousedown', handlers.mouseDown)
  target.addEventListener('mouseup', handlers.mouseUp)
  canvas.addEventListener('mousemove', handlers.mouseMove)
  canvas.addEventListener('mouseleave', handlers.mouseLeave)

  return () => {
    target.removeEventListener('keydown', handlers.keyDown)
    target.removeEventListener('keyup', handlers.keyUp)
    target.removeEventListener('blur', handlers.blur)
    canvas.removeEventListener('mousedown', handlers.mouseDown)
    target.removeEventListener('mouseup', handlers.mouseUp)
    canvas.removeEventListener('mousemove', handlers.mouseMove)
    canvas.removeEventListener('mouseleave', handlers.mouseLeave)
  }
}
