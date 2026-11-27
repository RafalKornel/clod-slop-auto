import { describe, expect, it } from 'vitest'
import { dmcaStandPoint } from './dmca-stand-point'

const room = { x: 0, y: 0, width: 400, height: 300 }
const tv = { x: 300, y: 20, width: 40, height: 20 }

describe('dmcaStandPoint', () => {
  it('stands on the left when the agent comes from the left', () => {
    expect(dmcaStandPoint({ x: 200, y: 290 }, 11, tv, 4, room)).toEqual({ x: 285, y: 40 })
  })

  it('stands on the right when the agent comes from the right or the centre', () => {
    expect(dmcaStandPoint({ x: 390, y: 290 }, 11, tv, 4, room)).toEqual({ x: 355, y: 40 })
    expect(dmcaStandPoint({ x: 320, y: 290 }, 11, tv, 4, room)).toEqual({ x: 355, y: 40 })
  })

  it('keeps the body inside the room', () => {
    const edge = { x: 0, y: 0, width: 40, height: 4 }
    expect(dmcaStandPoint({ x: 0, y: 100 }, 11, edge, 4, room)).toEqual({ x: 11, y: 11 })
  })
})
