import { describe, expect, it } from 'vitest'
import { IDENTITY_CAMERA } from './camera'
import { runDrawList } from './draw-list-runner'
import { makeRecordingSurface } from './test-fixtures'

describe('runDrawList sprites', () => {
  const surface = makeRecordingSurface({ width: 100, height: 100, clientOrigin: { x: 0, y: 0 } })
  runDrawList(surface, IDENTITY_CAMERA, [
    {
      kind: 'sprite',
      sprite: 'subagent-haiku',
      bounds: { x: 0, y: 0, width: 16, height: 16 },
      flipX: false,
      alpha: 0.5,
    },
  ])

  it('draws its pixels at its opacity, then restores full opacity', () => {
    expect(surface.calls[0]).toEqual({ method: 'setAlpha', args: [0.5] })
    expect(surface.calls.at(-1)).toEqual({ method: 'setAlpha', args: [1] })
    const between = surface.calls.slice(1, -1)
    expect(between.length).toBeGreaterThan(0)
    expect(between.every((call) => call.method === 'fillRect')).toBe(true)
  })
})
