import type { MaestroDesk, Rect } from '../core'
import type { DrawCommand } from './draw-command'
import { COLORS } from './palette'
import { textWidth } from './text-metrics'

const MAX_SIZE = 8
const MIN_SIZE = 4

/** Whole tokens, with a `k` suffix from 10000 up so it fits a small screen. */
export function formatTokens(tokens: number): string {
  const whole = Math.max(0, Math.floor(tokens))
  return whole >= 10000 ? `${Math.floor(whole / 1000)}k` : String(whole)
}

/** Largest text size (up to a cap) that fits `text` in `width`. */
function fittingSize(text: string, width: number): number {
  const fit = width / (text.length * 0.62)
  return Math.max(MIN_SIZE, Math.min(MAX_SIZE, fit))
}

/** The Maestro's desk with a computer whose screen shows the token count. */
export function maestroDeskCommands(desk: MaestroDesk, tokens: number): readonly DrawCommand[] {
  const { bounds } = desk
  const screen: Rect = {
    x: bounds.x + bounds.width * 0.15,
    y: bounds.y + 3,
    width: bounds.width * 0.7,
    height: bounds.height * 0.5,
  }
  const text = formatTokens(tokens)
  const size = fittingSize(text, screen.width - 4)
  return [
    { kind: 'rect', bounds, color: COLORS.maestroDesk },
    { kind: 'rect', bounds: { ...bounds, height: 2 }, color: COLORS.maestroDeskEdge },
    { kind: 'rect', bounds: { x: screen.x - 1, y: screen.y - 1, width: screen.width + 2, height: screen.height + 2 }, color: COLORS.monitor },
    { kind: 'rect', bounds: screen, color: COLORS.maestroScreen },
    {
      kind: 'text',
      text,
      position: { x: screen.x + screen.width / 2, y: screen.y + screen.height / 2 },
      size: textWidth(text, size) <= screen.width ? size : MIN_SIZE,
      color: COLORS.maestroText,
    },
    // Keyboard strip.
    {
      kind: 'rect',
      bounds: { x: bounds.x + bounds.width * 0.25, y: bounds.y + bounds.height * 0.72, width: bounds.width * 0.5, height: 3 },
      color: COLORS.maestroDeskEdge,
    },
  ]
}
