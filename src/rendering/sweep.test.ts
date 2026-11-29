import { describe, expect, it } from 'vitest'
import { sweepCommands, sweepGeometry } from './sweep'
import type { Swing } from './sweep'

function swing(progress: number): Swing {
  return { kind: 'swinging', aimAngle: 0, startAngle: -0.4, arcWidth: 1.6, direction: 1, range: 56, progress, hitIds: [], charge: { kind: 'none' } }
}

describe('sweepGeometry', () => {
  it('starts at the trailing end of the arc, a quarter arc behind the aim', () => {
    const g = sweepGeometry(swing(0))
    expect(g.startAngle).toBeCloseTo(-0.4)
    expect(g.leadAngle).toBeCloseTo(-0.4)
    expect(g.reach).toBe(56)
    expect(g.fade).toBe(1)
  })

  it('moves the leading edge across the arc and ends at the far side', () => {
    const mid = sweepGeometry(swing(0.5))
    expect(mid.leadAngle).toBeGreaterThan(-0.4)
    expect(mid.leadAngle).toBeLessThan(1.2)
    expect(mid.leadAngle).toBeGreaterThan(0.4) // eased: ahead of the linear midpoint
    expect(sweepGeometry(swing(1)).leadAngle).toBeCloseTo(1.2)
  })

  it('always reaches the whip range and fades at the end', () => {
    expect(sweepGeometry(swing(0.3)).reach).toBe(56)
    expect(sweepGeometry(swing(0.3)).fade).toBe(1)
    expect(sweepGeometry(swing(0.775)).fade).toBeCloseTo(0.5)
    expect(sweepGeometry(swing(1)).fade).toBe(0)
  })

  it('clamps progress outside 0..1', () => {
    expect(sweepGeometry(swing(2)).leadAngle).toBeCloseTo(1.2)
    expect(sweepGeometry(swing(-1)).leadAngle).toBeCloseTo(-0.4)
  })
})

describe('sweepCommands', () => {
  const origin = { x: 10, y: 10 }

  it('draws wedge slices, the leading edge and a tip', () => {
    const list = sweepCommands(origin, swing(0.4))
    expect(list.filter((c) => c.kind === 'wedge')).toHaveLength(6)
    expect(list.filter((c) => c.kind === 'line')).toHaveLength(1)
    expect(list.filter((c) => c.kind === 'circle')).toHaveLength(1)
  })

  it('puts the tip on the leading edge at the current reach', () => {
    const g = sweepGeometry(swing(0.4))
    const tip = sweepCommands(origin, swing(0.4)).find((c) => c.kind === 'circle')
    if (tip === undefined || tip.kind !== 'circle') throw new Error('tip')
    expect(tip.center.x).toBeCloseTo(10 + Math.cos(g.leadAngle) * g.reach)
    expect(tip.center.y).toBeCloseTo(10 + Math.sin(g.leadAngle) * g.reach)
  })

  it('covers a wider wedge as the swing goes on', () => {
    const span = (progress: number): number => {
      const wedges = sweepCommands(origin, swing(progress)).flatMap((c) =>
        c.kind === 'wedge' ? [c.endAngle - c.startAngle] : [],
      )
      return wedges.reduce((sum, value) => sum + value, 0)
    }
    expect(span(0.2)).toBeLessThan(span(0.5))
    expect(span(0.5)).toBeLessThan(span(0.9))
  })

  it('draws nothing once faded out', () => {
    expect(sweepCommands(origin, swing(1))).toEqual([])
  })
})
