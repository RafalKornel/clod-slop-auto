import type { DrawCommand } from './draw-command'
import { COLORS, LOOK } from './palette'
import { add } from '../core'
import type { Rect, Vec2 } from '../core'

/** An entity drawn with a sprite, plus the overlays that must sit above every sprite. */
export type Figure = {
  /** Bottom of the body in world y, used for depth order. */
  readonly sortY: number
  readonly body: readonly DrawCommand[]
  readonly overlay: readonly DrawCommand[]
  /** Name tag; drawn above everything, and only for entities near the player. */
  readonly tooltip: readonly DrawCommand[]
}

export function centeredRect(center: Vec2, width: number, height: number): Rect {
  return { x: center.x - width / 2, y: center.y - height / 2, width, height }
}

export function bodySize(radius: number): number {
  return radius * 2 * LOOK.bodySpriteFactor
}

export function shadow(position: Vec2, radius: number): DrawCommand {
  return {
    kind: 'circle',
    center: { x: position.x, y: position.y + radius * 0.6 },
    radius: radius * 0.9,
    color: COLORS.shadow,
  }
}

export function labelCommands(text: string, above: Vec2): readonly DrawCommand[] {
  if (text === '') return []
  return [{ kind: 'text', text, position: above, size: LOOK.labelSize, color: COLORS.text }]
}

/** The same figure with its body moved by `offset`. Health bars, labels and tooltips stay put. */
export function shiftBody(figure: Figure, offset: Vec2): Figure {
  return { ...figure, body: figure.body.map((command) => shiftCommand(command, offset)) }
}

function shiftCommand(command: DrawCommand, offset: Vec2): DrawCommand {
  switch (command.kind) {
    case 'rect':
      return { ...command, bounds: shiftRect(command.bounds, offset) }
    case 'sprite':
    case 'sprite-part':
    case 'sprite-shadow':
    case 'sprite-outline':
    case 'sprite-tint':
      return { ...command, bounds: shiftRect(command.bounds, offset) }
    case 'circle':
      return { ...command, center: add(command.center, offset) }
    case 'wedge':
    case 'ring':
      return { ...command, center: add(command.center, offset) }
    case 'line':
      return { ...command, from: add(command.from, offset), to: add(command.to, offset) }
    case 'tooltip':
      return { ...command, anchor: add(command.anchor, offset) }
    case 'rotated':
      return {
        ...command,
        pivot: add(command.pivot, offset),
        commands: command.commands.map((inner) => shiftCommand(inner, offset)),
      }
    case 'text':
      return { ...command, position: add(command.position, offset) }
  }
}

function shiftRect(bounds: Rect, offset: Vec2): Rect {
  return { ...bounds, x: bounds.x + offset.x, y: bounds.y + offset.y }
}
