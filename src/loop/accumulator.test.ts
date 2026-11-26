import { describe, expect, it } from 'vitest'
import { createAccumulator } from './accumulator'

const STEP = 1 / 60
const make = () => createAccumulator({ stepSeconds: STEP, maxFrameSeconds: 0.25 })

describe('accumulator', () => {
  it('runs no step for a short frame and reports alpha', () => {
    const result = make().advance(STEP / 2)
    expect(result.steps).toBe(0)
    expect(result.alpha).toBeCloseTo(0.5)
  })

  it('runs one step per full step of time', () => {
    const acc = make()
    expect(acc.advance(STEP).steps).toBe(1)
    expect(acc.advance(STEP * 3).steps).toBe(3)
  })

  it('carries the remainder across frames', () => {
    const acc = make()
    expect(acc.advance(STEP * 0.75).steps).toBe(0)
    const second = acc.advance(STEP * 0.75)
    expect(second.steps).toBe(1)
    expect(second.alpha).toBeCloseTo(0.5)
  })

  it('does not lose steps to float error', () => {
    const acc = make()
    let total = 0
    for (let i = 0; i < 60; i += 1) total += acc.advance(1 / 60).steps
    expect(total).toBe(60)
  })

  it('clamps long frames', () => {
    expect(make().advance(10).steps).toBe(15)
  })

  it('treats negative and non-finite time as zero', () => {
    const acc = make()
    expect(acc.advance(-1).steps).toBe(0)
    expect(acc.advance(Number.NaN).steps).toBe(0)
    expect(acc.advance(Number.POSITIVE_INFINITY).steps).toBe(0)
  })

  it('keeps alpha below 1', () => {
    expect(make().advance(STEP * 0.9999999).alpha).toBeLessThan(1)
  })

  it('reset drops leftover time', () => {
    const acc = make()
    acc.advance(STEP * 0.9)
    acc.reset()
    expect(acc.advance(STEP * 0.5).steps).toBe(0)
  })

  it('rejects bad config', () => {
    expect(() => createAccumulator({ stepSeconds: 0, maxFrameSeconds: 1 })).toThrow(RangeError)
    expect(() => createAccumulator({ stepSeconds: 1, maxFrameSeconds: 0.5 })).toThrow(RangeError)
  })
})
