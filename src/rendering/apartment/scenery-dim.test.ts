import { describe, expect, it } from 'vitest'
import { APARTMENT_HOUSE } from '../../core'
import type { DrawCommand } from '../draw-command'
import { APARTMENT_COLORS } from './apartment-colors'
import { apartmentFloorCommands, apartmentFurnitureCommands, apartmentStructureCommands } from './apartment-commands'
import { dimmedScenery } from './scenery-dim'

const BOUNDS = { x: 10, y: 20, width: 30, height: 40 }

function shadeOf(command: DrawCommand): string | undefined {
  return 'color' in command ? command.color : undefined
}

describe('dimmedScenery', () => {
  it('follows a rect with a shade of the same bounds', () => {
    const rect: DrawCommand = { kind: 'rect', bounds: BOUNDS, color: '#fff' }
    expect(dimmedScenery([rect])).toEqual([rect, { kind: 'rect', bounds: BOUNDS, color: APARTMENT_COLORS.sceneryShade }])
  })

  it('follows a sprite with a silhouette shade, so only its opaque pixels are darkened', () => {
    const sprite: DrawCommand = { kind: 'sprite', sprite: 'bed', bounds: BOUNDS, flipX: false, alpha: 1 }
    expect(dimmedScenery([sprite])).toEqual([
      sprite,
      { kind: 'sprite-shadow', sprite: 'bed', bounds: BOUNDS, color: APARTMENT_COLORS.sceneryShade },
    ])
  })

  it('follows an opaque sprite part with a flat shade of its bounds', () => {
    const part: DrawCommand = { kind: 'sprite-part', sprite: 'floor-sand', source: BOUNDS, bounds: BOUNDS }
    expect(dimmedScenery([part])).toEqual([part, { kind: 'rect', bounds: BOUNDS, color: APARTMENT_COLORS.sceneryShade }])
  })

  it('leaves drop shadows and other kinds as they are', () => {
    const shadow: DrawCommand = { kind: 'sprite-shadow', sprite: 'bed', bounds: BOUNDS, color: '#000' }
    const circle: DrawCommand = { kind: 'circle', center: { x: 0, y: 0 }, radius: 4, color: '#f00' }
    expect(dimmedScenery([shadow, circle])).toEqual([shadow, circle])
  })

  it('keeps the order of the commands and adds one shade per scenery command', () => {
    const first: DrawCommand = { kind: 'rect', bounds: BOUNDS, color: '#111' }
    const second: DrawCommand = { kind: 'rect', bounds: BOUNDS, color: '#222' }
    const result = dimmedScenery([first, second])
    expect(result).toHaveLength(4)
    expect(result[0]).toBe(first)
    expect(result[2]).toBe(second)
    expect(shadeOf(result[1] ?? first)).toBe(APARTMENT_COLORS.sceneryShade)
    expect(shadeOf(result[3] ?? first)).toBe(APARTMENT_COLORS.sceneryShade)
  })
})

describe('scenery layers', () => {
  it('dims walls, windows, stairs and furniture', () => {
    const structure = apartmentStructureCommands(APARTMENT_HOUSE)
    const furniture = apartmentFurnitureCommands(0)
    expect(structure.some((command) => shadeOf(command) === APARTMENT_COLORS.sceneryShade)).toBe(true)
    expect(furniture.some((command) => shadeOf(command) === APARTMENT_COLORS.sceneryShade)).toBe(true)
  })

  it('dims rugs on the floor and keeps the room floor shade', () => {
    const floor = apartmentFloorCommands(0)
    expect(floor.some((command) => shadeOf(command) === APARTMENT_COLORS.sceneryShade)).toBe(true)
    expect(floor.some((command) => shadeOf(command) === APARTMENT_COLORS.floorShade)).toBe(true)
  })
})
