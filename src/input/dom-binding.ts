import { createDomHandlers } from './dom-handlers'
import type { InputState } from './input-state'

/**
 * Thin DOM adapter: attaches browser listeners that feed `state`.
 * Keyboard and blur listen on `target` (the window); the mouse only on `canvas`,
 * so clicks on HUD panels (which sit above it) never whip.
 * Returns a function that removes the listeners.
 */
export function bindInput(target: Window, canvas: HTMLElement, state: InputState): () => void {
  const handlers = createDomHandlers(state)

  target.addEventListener('keydown', handlers.keyDown)
  target.addEventListener('keyup', handlers.keyUp)
  target.addEventListener('blur', handlers.blur)
  canvas.addEventListener('mousedown', handlers.mouseDown)
  canvas.addEventListener('mousemove', handlers.mouseMove)
  canvas.addEventListener('mouseleave', handlers.mouseLeave)

  return () => {
    target.removeEventListener('keydown', handlers.keyDown)
    target.removeEventListener('keyup', handlers.keyUp)
    target.removeEventListener('blur', handlers.blur)
    canvas.removeEventListener('mousedown', handlers.mouseDown)
    canvas.removeEventListener('mousemove', handlers.mouseMove)
    canvas.removeEventListener('mouseleave', handlers.mouseLeave)
  }
}
