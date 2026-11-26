import { describe, expect, it } from 'vitest'
import type { Clod } from './clod'
import { clodPosition } from './clod-position'

const seat = { x: 50, y: 60 }

function clodWith(activity: Clod['activity']): Clod {
  return { id: 'clod-1', deskId: 'desk-1', tier: 'free', motivation: 0, activity }
}

describe('clodPosition', () => {
  it('is the seat for a working Clod', () => {
    expect(clodPosition(clodWith({ kind: 'working' }), seat)).toEqual(seat)
  })

  it('is the seat for distracted and rate-limited Clods', () => {
    expect(clodPosition(clodWith({ kind: 'distracted', trollId: 'troll-1' }), seat)).toEqual(seat)
    expect(
      clodPosition(clodWith({ kind: 'rate-limited', remainingSeconds: 1 }), seat),
    ).toEqual(seat)
  })

  it('is the Clod\'s own position while walking back to its seat', () => {
    const position = { x: 90, y: 70 }
    expect(clodPosition(clodWith({ kind: 'returning', position }), seat)).toEqual(position)
  })

  it('is the Clod\'s own position while fleeing', () => {
    const position = { x: 120, y: 30 }
    const activity = { kind: 'fleeing' as const, position, heading: 0, secondsUntilTurn: 1 }
    expect(clodPosition(clodWith(activity), seat)).toEqual(position)
  })
})
