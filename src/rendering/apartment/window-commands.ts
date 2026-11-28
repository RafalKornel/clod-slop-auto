import type { DrawCommand } from '../draw-command'
import { APARTMENT_COLORS } from './apartment-colors'
import { axisRect } from './axis-rect'
import type { WallWindow } from './windows'

/** Inset of the glass from the window's ends and from the wall faces. */
const GLASS_ALONG = 3
const GLASS_ACROSS = 3
/** Width of the bar that splits the glass into two panes. */
const MULLION = 2

/**
 * A window drawn over its wall (`thickness` thick): a dark outline, a light frame, aqua glass in
 * two panes with a pale shine along the outer half.
 */
export function windowCommands(wallWindow: WallWindow, thickness: number): readonly DrawCommand[] {
  const { axis, at, from, to } = wallWindow
  const length = to - from
  const face = at - thickness / 2
  const glassFace = face + GLASS_ACROSS
  const glassDepth = thickness - GLASS_ACROSS * 2
  const shineAcross = wallWindow.inside > 0 ? glassFace : glassFace + glassDepth / 2
  const middle = from + length / 2
  return [
    { kind: 'rect', bounds: axisRect(axis, from, length, face, thickness), color: APARTMENT_COLORS.outline },
    {
      kind: 'rect',
      bounds: axisRect(axis, from + 1, length - 2, face + 1, thickness - 2),
      color: APARTMENT_COLORS.windowFrame,
    },
    {
      kind: 'rect',
      bounds: axisRect(axis, from + GLASS_ALONG, length - GLASS_ALONG * 2, glassFace, glassDepth),
      color: APARTMENT_COLORS.windowGlass,
    },
    {
      kind: 'rect',
      bounds: axisRect(axis, from + GLASS_ALONG, length - GLASS_ALONG * 2, shineAcross, glassDepth / 2),
      color: APARTMENT_COLORS.windowShine,
    },
    {
      kind: 'rect',
      bounds: axisRect(axis, middle - MULLION / 2, MULLION, glassFace, glassDepth),
      color: APARTMENT_COLORS.windowFrame,
    },
  ]
}
