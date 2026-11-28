import { describe, expect, it } from 'vitest'
import { lockedAreas, lockedOverlayCommands } from './locked-overlay'

describe('locked overlay', () => {
  it('covers everything but the living room at level 1, keeping its walls lit', () => {
    expect(lockedAreas({ x: 0, y: 0, width: 640, height: 360 })).toEqual([
      // Below the living room: the deck, the shed and the bottom outer wall.
      { x: -12, y: 364, width: 1144, height: 188 },
      // Right of it: the kitchen, bedroom, bathroom, den and the right outer wall.
      { x: 644, y: -12, width: 488, height: 376 },
    ])
  })

  it('covers only the bottom strip once the office is 960x450', () => {
    expect(lockedAreas({ x: 0, y: 0, width: 960, height: 450 })).toEqual([
      { x: -12, y: 454, width: 1144, height: 98 },
      { x: 964, y: -12, width: 168, height: 466 },
    ])
  })

  it('covers nothing at the full size', () => {
    expect(lockedOverlayCommands({ x: 0, y: 0, width: 1120, height: 540 })).toEqual([])
  })

  it('draws the locked areas in translucent dusk purple', () => {
    const commands = lockedOverlayCommands({ x: 0, y: 0, width: 800, height: 360 })
    expect(commands.length).toBeGreaterThan(0)
    for (const command of commands) {
      expect(command).toMatchObject({ kind: 'rect', color: 'rgba(26, 16, 35, 0.7)' })
    }
  })
})
