import type { MaestroDesk, Rect } from '../core'
import type { DrawCommand } from './draw-command'
import { COLORS } from './palette'

/** The Maestro's desk with a computer. The screen is static placeholder lines. */
export function maestroDeskCommands(desk: MaestroDesk): readonly DrawCommand[] {
  const { bounds } = desk
  const screen: Rect = {
    x: bounds.x + bounds.width * 0.15,
    y: bounds.y + 3,
    width: bounds.width * 0.7,
    height: bounds.height * 0.5,
  }
  return [
    { kind: 'rect', bounds, color: COLORS.maestroDesk },
    { kind: 'rect', bounds: { ...bounds, height: 2 }, color: COLORS.maestroDeskEdge },
    { kind: 'rect', bounds: { x: screen.x - 1, y: screen.y - 1, width: screen.width + 2, height: screen.height + 2 }, color: COLORS.monitor },
    { kind: 'rect', bounds: screen, color: COLORS.maestroScreen },
    // Placeholder screen lines.
    { kind: 'rect', bounds: { x: screen.x + 3, y: screen.y + 3, width: screen.width * 0.5, height: 1 }, color: COLORS.maestroText },
    { kind: 'rect', bounds: { x: screen.x + 3, y: screen.y + 5, width: screen.width * 0.3, height: 1 }, color: COLORS.maestroText },
    // Keyboard strip.
    {
      kind: 'rect',
      bounds: { x: bounds.x + bounds.width * 0.25, y: bounds.y + bounds.height * 0.72, width: bounds.width * 0.5, height: 3 },
      color: COLORS.maestroDeskEdge,
    },
  ]
}
