import { describe, expect, it } from 'vitest'
import { ANIMATIONS } from '../../assets'
import { BOAT_MOTION, boatMotion } from './float-motion'

describe('boatMotion', () => {
  it('is at rest at the start of a wave', () => {
    expect(boatMotion(0)).toEqual({ bob: 0, angle: 0 })
  })

  it('is at the top and the bottom of the bob a quarter and three quarters of a period in', () => {
    const quarter = BOAT_MOTION.bobPeriodSeconds / 4
    expect(boatMotion(quarter).bob).toBeCloseTo(BOAT_MOTION.bobAmplitude)
    expect(boatMotion(3 * quarter).bob).toBeCloseTo(-BOAT_MOTION.bobAmplitude)
  })

  it('takes as long as one loop of the water', () => {
    const water = ANIMATIONS['floor-water']
    expect(BOAT_MOTION.bobPeriodSeconds).toBe(water.frames.length / water.fps)
  })

  it('repeats every period', () => {
    const time = 0.7
    const later = boatMotion(time + BOAT_MOTION.bobPeriodSeconds)
    expect(later.bob).toBeCloseTo(boatMotion(time).bob)
    expect(later.angle).toBeCloseTo(boatMotion(time).angle)
  })

  it('tilts with the bob, in step with the wave', () => {
    const quarter = BOAT_MOTION.bobPeriodSeconds / 4
    const crest = boatMotion(quarter)
    const trough = boatMotion(3 * quarter)
    expect(crest.angle).toBeGreaterThan(0)
    expect(trough.angle).toBeCloseTo(-crest.angle)
    expect(crest.angle).toBeCloseTo((BOAT_MOTION.tiltDegrees * Math.PI) / 180)
  })

  it('follows the config: a larger bob moves further', () => {
    const quarter = BOAT_MOTION.bobPeriodSeconds / 4
    const bigger = { ...BOAT_MOTION, bobAmplitude: 3 }
    expect(boatMotion(quarter, bigger).bob).toBeCloseTo(3)
  })

  it('follows the config: a shorter period moves faster', () => {
    const faster = { ...BOAT_MOTION, bobPeriodSeconds: 1.5 }
    expect(boatMotion(0.375, faster).bob).toBeCloseTo(BOAT_MOTION.bobAmplitude)
  })

  it('stays at rest for a period of zero or a time that is not a number', () => {
    expect(boatMotion(1, { ...BOAT_MOTION, bobPeriodSeconds: 0 })).toEqual({ bob: 0, angle: 0 })
    expect(boatMotion(Number.NaN)).toEqual({ bob: 0, angle: 0 })
  })
})
