import { describe, expect, it } from 'vitest'
import type { DrawCommand } from './draw-command'
import { shiftBody } from './figure'
import type { Figure } from './figure'

describe('shiftBody', () => {
  it('moves the bounds of sprite-shadow commands like the other sprite kinds', () => {
    const shadow: DrawCommand = {
      kind: 'sprite-shadow',
      sprite: 'sofa-tropical',
      bounds: { x: 1, y: 2, width: 10, height: 6 },
      color: '#000',
    }
    const figure: Figure = { sortY: 0, body: [shadow], overlay: [], tooltip: [] }

    const shifted = shiftBody(figure, { x: 3, y: -4 })

    expect(shifted.body).toEqual([{ ...shadow, bounds: { x: 4, y: -2, width: 10, height: 6 } }])
  })
})
