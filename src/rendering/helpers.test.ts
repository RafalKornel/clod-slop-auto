import { describe, expect, it } from 'vitest'
import { PortProgress, Player } from '../core'
import { deskSpotCommands } from './desk-spots'
import { drumKitCommands } from './drum-kit'
import { highlightedInteractable } from './highlight'
import { maestroDeskCommands } from './maestro-desk'
import { floorColor } from './office-commands'
import { dashedOutlineCommands } from './outline'
import { makeState } from './test-fixtures'
import { tvBarFraction, tvCommands, tvLabel } from './tv'

describe('highlight selection', () => {
  const base = makeState()
  it('picks the nearest interactable within range', () => {
    const state = base.withPlayer(new Player({ ...base.player, position: { x: 96, y: 75 } }))
    expect(highlightedInteractable(state, 48)).toMatchObject({ kind: 'clod' })
  })
  it('picks nothing out of range', () => {
    const state = base.withPlayer(new Player({ ...base.player, position: { x: 10, y: 180 } }))
    expect(highlightedInteractable(state, 20)).toBeNull()
  })
})

describe('desk spots', () => {
  it('draws a ghost fill and dashed edges', () => {
    const commands = deskSpotCommands({
      id: 'spot-1',
      bounds: { x: 0, y: 0, width: 64, height: 32 },
      seat: { x: 32, y: 40 },
      gate: { kind: 'none' },
    })
    expect(commands.length).toBeGreaterThan(8)
  })
  it('leaves gaps along an edge', () => {
    const dashes = dashedOutlineCommands({ x: 0, y: 0, width: 28, height: 4 }, 4, 3, 1, '#fff')
    const top = dashes.filter((c) => c.kind === 'rect' && c.bounds.y === 0 && c.bounds.height === 1)
    expect(top).toHaveLength(4)
  })
})

describe('TV', () => {
  const tv = { bounds: { x: 0, y: 0, width: 80, height: 24 } }
  const progress = new PortProgress({ stage: 'it-runs', completion: 0.25, completedStages: ['it-boots'] })
  it('shows the stage label and a bar filled to completion', () => {
    expect(tvLabel(progress, 74)).toBe('It runs')
    expect(tvBarFraction(progress)).toBe(0.25)
    const fill = tvCommands(tv, progress).filter((c) => c.kind === 'rect' && c.color === '#5ec8ff')
    expect(fill[0]).toMatchObject({ bounds: { width: 66 * 0.25 } })
  })
  it('drops the label when it does not fit', () => {
    const master = new PortProgress({ stage: 'master-race', completion: 0.25, completedStages: ['it-boots'] })
    expect(tvLabel(master, 20)).toBe('')
  })
})

describe('Maestro desk', () => {
  it('draws no text, so the token count is not on the screen', () => {
    const commands = maestroDeskCommands({ bounds: { x: 0, y: 0, width: 64, height: 32 } })
    expect(commands.some((c) => c.kind === 'text')).toBe(false)
    expect(commands.length).toBeGreaterThan(4)
  })
})

describe('drum kit', () => {
  it('draws basic shapes inside its bounds', () => {
    const bounds = { x: 10, y: 20, width: 64, height: 40 }
    const commands = drumKitCommands({ bounds })
    const circles = commands.flatMap((c) => (c.kind === 'circle' ? [c] : []))
    expect(circles.length).toBeGreaterThan(4)
    for (const { center, radius } of circles) {
      expect(center.x - radius).toBeGreaterThanOrEqual(bounds.x)
      expect(center.x + radius).toBeLessThanOrEqual(bounds.x + bounds.width)
      expect(center.y - radius).toBeGreaterThanOrEqual(bounds.y)
      expect(center.y + radius).toBeLessThanOrEqual(bounds.y + bounds.height)
    }
  })
})

describe('office level floors', () => {
  it('tints per level and reuses the last past the table', () => {
    expect(floorColor(1)).not.toBe(floorColor(2))
    expect(floorColor(99)).toBe(floorColor(5))
    expect(floorColor(0)).toBe(floorColor(1))
  })
})
