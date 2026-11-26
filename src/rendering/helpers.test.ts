import { describe, expect, it } from 'vitest'
import { deskSpotCommands } from './desk-spots'
import { highlightedInteractable } from './highlight'
import { formatTokens, maestroDeskCommands } from './maestro-desk'
import { floorColor } from './office-commands'
import { dashedOutlineCommands } from './outline'
import { makeState } from './test-fixtures'
import { healthFraction } from './troll-bar'
import { tvBarFraction, tvCommands, tvLabel } from './tv'

describe('troll health', () => {
  it('is health over max, clamped', () => {
    const troll = makeState().trolls[0]
    if (troll === undefined) throw new Error('fixture')
    expect(healthFraction(troll)).toBe(1)
    expect(healthFraction({ ...troll, health: 1 })).toBeCloseTo(1 / 3)
    expect(healthFraction({ ...troll, health: -1 })).toBe(0)
    expect(healthFraction({ ...troll, maxHealth: 0 })).toBe(0)
  })
})

describe('highlight selection', () => {
  const base = makeState()
  it('picks the nearest interactable within range', () => {
    const state = { ...base, player: { ...base.player, position: { x: 96, y: 75 } } }
    expect(highlightedInteractable(state, 48)).toMatchObject({ kind: 'clod' })
  })
  it('picks nothing out of range', () => {
    const state = { ...base, player: { ...base.player, position: { x: 10, y: 180 } } }
    expect(highlightedInteractable(state, 20)).toBeNull()
  })
})

describe('desk spots', () => {
  it('draws a ghost fill and dashed edges', () => {
    const commands = deskSpotCommands({
      id: 'spot-1',
      bounds: { x: 0, y: 0, width: 64, height: 32 },
      seat: { x: 32, y: 40 },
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
  const progress = { stage: 'it-runs', completion: 0.25, completedStages: ['it-boots'] } as const
  it('shows the stage label and a bar filled to completion', () => {
    expect(tvLabel(progress, 74)).toBe('It runs')
    expect(tvBarFraction(progress)).toBe(0.25)
    const fill = tvCommands(tv, progress).filter((c) => c.kind === 'rect' && c.color === '#5ec8ff')
    expect(fill[0]).toMatchObject({ bounds: { width: 66 * 0.25 } })
  })
  it('drops the label when it does not fit', () => {
    expect(tvLabel({ ...progress, stage: 'master-race' }, 20)).toBe('')
  })
})

describe('Maestro desk', () => {
  it('formats the token count', () => {
    expect(formatTokens(0)).toBe('0')
    expect(formatTokens(123.9)).toBe('123')
    expect(formatTokens(12500)).toBe('12k')
  })
  it('shows the tokens on the screen', () => {
    const commands = maestroDeskCommands({ bounds: { x: 0, y: 0, width: 64, height: 32 } }, 42)
    expect(commands).toContainEqual(expect.objectContaining({ kind: 'text', text: '42' }))
  })
})

describe('office level floors', () => {
  it('tints per level and reuses the last past the table', () => {
    expect(floorColor(1)).not.toBe(floorColor(2))
    expect(floorColor(99)).toBe(floorColor(5))
    expect(floorColor(0)).toBe(floorColor(1))
  })
})
