import type { GameState } from '../core'
import type { DrawCommand } from './draw-command'
import { COLORS, LEVEL_FLOORS, LOOK } from './palette'

/** Floor tint for an office level; levels past the table reuse the last tint. */
export function floorColor(level: number): string {
  const index = Math.min(LEVEL_FLOORS.length - 1, Math.max(0, level - 1))
  return LEVEL_FLOORS[index] ?? COLORS.floor
}

/** Wall trim, floor and tile grid. Fills the live `office.bounds`, so it grows with the level. */
export function floorCommands(state: GameState): readonly DrawCommand[] {
  const { bounds, level } = state.office
  const commands: DrawCommand[] = [
    {
      kind: 'rect',
      bounds: { x: bounds.x - 4, y: bounds.y - 4, width: bounds.width + 8, height: bounds.height + 4 },
      color: COLORS.wallTrim,
    },
    { kind: 'rect', bounds, color: floorColor(level) },
  ]
  for (let x = bounds.x + LOOK.tile; x < bounds.x + bounds.width; x += LOOK.tile) {
    commands.push({
      kind: 'rect',
      bounds: { x, y: bounds.y, width: 1, height: bounds.height },
      color: COLORS.floorGrid,
    })
  }
  for (let y = bounds.y + LOOK.tile; y < bounds.y + bounds.height; y += LOOK.tile) {
    commands.push({
      kind: 'rect',
      bounds: { x: bounds.x, y, width: bounds.width, height: 1 },
      color: COLORS.floorGrid,
    })
  }
  return commands
}
