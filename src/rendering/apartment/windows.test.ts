import { describe, expect, it } from 'vitest'
import { APARTMENT_HOUSE } from '../../core'
import { INTERIOR_WALL, OUTER_WALL } from './rooms'
import { windowCommands } from './window-commands'
import { WINDOWS } from './windows'

const WALLS = APARTMENT_HOUSE.walls

describe('windows', () => {
  it('sit on an outer wall and are 48 to 64 long', () => {
    for (const wallWindow of WINDOWS) {
      const wall = WALLS.find(
        (line) =>
          line.thickness === OUTER_WALL &&
          line.axis === wallWindow.axis &&
          line.at === wallWindow.at &&
          line.from <= wallWindow.from &&
          line.to >= wallWindow.to,
      )
      expect(wall).toBeDefined()
      expect(wallWindow.to - wallWindow.from).toBeGreaterThanOrEqual(48)
      expect(wallWindow.to - wallWindow.from).toBeLessThanOrEqual(64)
    }
  })

  it('stay clear of the posts where interior walls meet the outer wall', () => {
    const post = INTERIOR_WALL / 2 + 1
    for (const wallWindow of WINDOWS) {
      for (const wall of WALLS.filter((line) => line.thickness === INTERIOR_WALL && line.axis !== wallWindow.axis)) {
        expect(wall.at + post <= wallWindow.from || wall.at - post >= wallWindow.to).toBe(true)
      }
    }
  })

  it('are drawn inside the wall band', () => {
    const wallWindow = { axis: 'horizontal', at: -6, from: 200, to: 256, inside: 1 } as const
    const bounds = windowCommands(wallWindow, OUTER_WALL).flatMap((command) =>
      command.kind === 'rect' ? [command.bounds] : [],
    )
    expect(bounds.length).toBeGreaterThan(0)
    for (const rect of bounds) {
      expect(rect.x).toBeGreaterThanOrEqual(200)
      expect(rect.x + rect.width).toBeLessThanOrEqual(256)
      expect(rect.y).toBeGreaterThanOrEqual(-12)
      expect(rect.y + rect.height).toBeLessThanOrEqual(0)
    }
  })
})
