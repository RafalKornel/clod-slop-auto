import { describe, expect, it } from 'vitest'
import { sweepFraction, sweepLeadAngle } from '../core'
import type { Charging, Spin, Swing } from '../core'
import { ROPE_SEGMENTS, chargeRope, lashExtension, lashRope, lashTip, spinRope, spinTipAngle } from './whip-rope'

const origin = { x: 10, y: 20 }

function swing(progress: number, direction: 1 | -1 = 1): Swing {
  return { kind: 'swinging', aimAngle: 0, startAngle: -0.4, arcWidth: 1.6, direction, range: 50, progress, hitIds: [], charge: { kind: 'none' } }
}

const spin: Spin = { kind: 'spinning', power: 'charged', startAngle: 0, turns: 2, range: 80, seconds: 0.6, progress: 0.3, chargeQueued: false }

function angleOf(point: { x: number; y: number }): number {
  return Math.atan2(point.y - origin.y, point.x - origin.x)
}

function distanceOf(point: { x: number; y: number }): number {
  return Math.hypot(point.x - origin.x, point.y - origin.y)
}

describe('lashExtension', () => {
  it('shoots out from 60%, snaps a little past full, then sags back', () => {
    expect(lashExtension(0)).toBeCloseTo(0.6)
    expect(lashExtension(0.2)).toBeCloseTo(1)
    expect(lashExtension(0.35)).toBeGreaterThan(1)
    expect(lashExtension(1)).toBeLessThan(1)
    expect(lashExtension(1)).toBeGreaterThan(0.75)
  })
})

describe('lashRope', () => {
  it('has one point per segment end, from the hand to the tip', () => {
    expect(lashRope(origin, swing(0.3))).toHaveLength(ROPE_SEGMENTS + 1)
  })

  it('puts the tip on the game leading edge, at the stretched reach', () => {
    for (const direction of [1, -1] as const) {
      const lash = swing(0.3, direction)
      const tip = lashRope(origin, lash).at(-1)
      if (tip === undefined) throw new Error('empty rope')
      const lead = sweepLeadAngle(-0.4, 1.6, direction, sweepFraction(0.3))
      expect(angleOf(tip)).toBeCloseTo(lead)
      expect(distanceOf(tip)).toBeCloseTo(50 * lashExtension(0.3))
      expect(lashTip(origin, lash, 0.3).x).toBeCloseTo(tip.x)
      expect(lashTip(origin, lash, 0.3).y).toBeCloseTo(tip.y)
    }
  })

  it('curls: the hand runs ahead of the tip in the sweep direction', () => {
    const forehand = lashRope(origin, swing(0.2))
    const backhand = lashRope(origin, swing(0.2, -1))
    const [handF, handB] = [forehand[1], backhand[1]]
    const [tipF, tipB] = [forehand.at(-1), backhand.at(-1)]
    if (handF === undefined || handB === undefined || tipF === undefined || tipB === undefined) throw new Error('empty rope')
    expect(angleOf(handF)).toBeGreaterThan(angleOf(tipF))
    expect(angleOf(handB)).toBeLessThan(angleOf(tipB))
  })
})

describe('spinRope', () => {
  it('puts the tip at the spin reach on the spin angle', () => {
    const tip = spinRope(origin, spin).at(-1)
    if (tip === undefined) throw new Error('empty rope')
    const angle = spinTipAngle(spin, spin.progress)
    expect(distanceOf(tip)).toBeCloseTo(80)
    expect(Math.cos(angleOf(tip))).toBeCloseTo(Math.cos(angle))
    expect(Math.sin(angleOf(tip))).toBeCloseTo(Math.sin(angle))
  })

  it('turns the full number of turns by the end', () => {
    expect(spinTipAngle(spin, 1)).toBeCloseTo(Math.PI * 4)
    expect(spinTipAngle(spin, 0)).toBeCloseTo(0)
  })
})

describe('chargeRope', () => {
  const charge = (seconds: number): Charging => ({ kind: 'charging', seconds, level: 'none', walkMultiplier: 0.6 })

  it('stays within the coil reach and twirls as the charge goes on', () => {
    const early = chargeRope(origin, charge(0), 26)
    const later = chargeRope(origin, charge(0.3), 26)
    for (const point of later) expect(distanceOf(point)).toBeLessThanOrEqual(26 + 1e-9)
    expect(later.at(-1)).not.toEqual(early.at(-1))
  })
})
