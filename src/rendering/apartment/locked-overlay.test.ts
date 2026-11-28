import { describe, expect, it } from 'vitest'
import type { Rect, Vec2 } from '../../core'
import { lockedAreas, lockedOverlayCommands } from './locked-overlay'
import { ROOMS } from './rooms'

function room(name: string): Rect {
  const found = ROOMS.find((candidate) => candidate.name === name)
  if (found === undefined) throw new Error(`no room ${name}`)
  return found.bounds
}

function covered(areas: readonly Rect[], { x, y }: Vec2): boolean {
  return areas.some((area) => x >= area.x && x < area.x + area.width && y >= area.y && y < area.y + area.height)
}

describe('locked overlay', () => {
  it('covers a locked room and its outer wall, keeping the walls of the open rooms lit', () => {
    const areas = lockedAreas([room('kitchen')])
    expect(covered(areas, { x: 528, y: 340 })).toBe(true)
    expect(covered(areas, { x: 608, y: 340 })).toBe(true)
    // The wall to the main room, the main room itself and the toilet stay lit.
    expect(covered(areas, { x: 458, y: 340 })).toBe(false)
    expect(covered(areas, { x: 300, y: 340 })).toBe(false)
    expect(covered(areas, { x: 528, y: 600 })).toBe(false)
  })

  it('does not widen a deck, which has no side walls', () => {
    expect(lockedAreas([room('concrete deck')])).toEqual([{ x: 0, y: 0, width: 600, height: 106 }])
  })

  it('covers nothing when every room is open', () => {
    expect(lockedOverlayCommands([])).toEqual([])
  })

  it('draws the locked areas in translucent dusk purple', () => {
    const commands = lockedOverlayCommands([room('kitchen'), room('toilet')])
    expect(commands.length).toBeGreaterThan(0)
    for (const command of commands) {
      expect(command).toMatchObject({ kind: 'rect', color: 'rgba(26, 16, 35, 0.7)' })
    }
  })
})
