import { describe, expect, it } from 'vitest'
import { getSpriteImage } from '../../assets'
import { APARTMENT_HOUSE, postSide, wallRects, wallSegments } from '../../core'
import type { Rect } from '../../core'
import type { DrawCommand } from '../draw-command'
import { railingStrip } from './railing-commands'
import { wallCommands } from './wall-commands'

function rectsOf(commands: readonly DrawCommand[]): readonly Rect[] {
  return commands.flatMap((command) => (command.kind === 'rect' ? [command.bounds] : []))
}

function inside(rect: Rect, outer: Rect): boolean {
  return (
    rect.x >= outer.x &&
    rect.y >= outer.y &&
    rect.x + rect.width <= outer.x + outer.width &&
    rect.y + rect.height <= outer.y + outer.height
  )
}

describe('drawn structure matches collision', () => {
  const blocking = wallRects(APARTMENT_HOUSE)

  it('draws every wall band and post cap inside a blocking rectangle', () => {
    const drawn = rectsOf(wallCommands(APARTMENT_HOUSE.walls, APARTMENT_HOUSE.openings))
    expect(drawn.length).toBeGreaterThan(0)
    for (const rect of drawn) expect(blocking.some((wall) => inside(rect, wall)), JSON.stringify(rect)).toBe(true)
  })

  it('blocks exactly the drawn post caps at the doorway jambs, leaving the opening clear', () => {
    for (const door of APARTMENT_HOUSE.openings) {
      // The front and back walls of the house are the thickest.
      const half = postSide(12) / 2
      const along = door.axis === 'horizontal' ? 'x' : 'y'
      const size = door.axis === 'horizontal' ? 'width' : 'height'
      const pieces = blocking.filter((rect) => rect[along] < door.to && rect[along] + rect[size] > door.from)
      const crossing = pieces.filter((rect) =>
        door.axis === 'horizontal'
          ? rect.y < door.at && rect.y + rect.height > door.at
          : rect.x < door.at && rect.x + rect.width > door.at,
      )
      for (const rect of crossing) {
        // Only a post may reach into the gap, by half a post at most.
        const reach = Math.min(rect[along] + rect[size] - door.from, door.to - rect[along])
        expect(reach).toBeLessThanOrEqual(half)
      }
    }
  })

  it('draws each railing with its rail exactly on the blocking band', () => {
    for (const railing of APARTMENT_HOUSE.railings) {
      for (const piece of wallSegments(railing, APARTMENT_HOUSE.openings)) {
        const strip = railingStrip(piece)
        const { runs } = getSpriteImage(strip.sprite)
        const across = piece.axis === 'horizontal' ? runs.map((run) => run.y) : runs.flatMap((run) => [run.x, run.x + run.width - 1])
        const first = Math.min(...across)
        const last = Math.max(...across)
        const origin = piece.axis === 'horizontal' ? strip.area.y : strip.area.x
        expect(origin + first).toBe(piece.at - piece.thickness / 2)
        expect(origin + last + 1).toBe(piece.at + piece.thickness / 2)
      }
    }
  })
})
