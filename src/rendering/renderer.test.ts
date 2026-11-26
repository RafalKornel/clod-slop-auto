import { describe, expect, it } from 'vitest'
import { interpolateState } from './interpolate'
import { createRenderer } from './renderer'
import { makeRecordingSurface, makeState } from './test-fixtures'

const viewport = { width: 704, height: 512, clientOrigin: { x: 50, y: 30 } }

describe('interpolateState', () => {
  const previous = makeState()
  const current = {
    ...previous,
    player: { ...previous.player, position: { x: 120, y: 140 } },
    trolls: previous.trolls.map((troll) => ({ ...troll, position: { x: 220, y: 100 } })),
  }

  it('blends player and troll positions', () => {
    const state = interpolateState(previous, current, 0.5)
    expect(state.player.position).toEqual({ x: 110, y: 130 })
    expect(state.trolls[0]?.position).toEqual({ x: 210, y: 100 })
  })

  it('returns the endpoints at alpha 0 and 1', () => {
    expect(interpolateState(previous, current, 0).player.position).toEqual(previous.player.position)
    expect(interpolateState(previous, current, 1).player.position).toEqual(current.player.position)
  })

  it('draws a new troll where it is', () => {
    const state = interpolateState({ ...previous, trolls: [] }, current, 0.5)
    expect(state.trolls[0]?.position).toEqual({ x: 220, y: 100 })
  })
})

describe('createRenderer', () => {
  it('clears, then draws through the surface', () => {
    const surface = makeRecordingSurface(viewport)
    const state = makeState()
    createRenderer(surface).render({ previous: state, current: state, alpha: 1, timeSeconds: 0 })
    expect(surface.calls[0]?.method).toBe('clear')
    expect(surface.calls.some((call) => call.method === 'fillRect')).toBe(true)
  })

  it('exposes a screenToWorld that inverts the drawn camera', () => {
    const surface = makeRecordingSurface(viewport)
    const state = makeState()
    const renderer = createRenderer(surface)
    renderer.render({ previous: state, current: state, alpha: 1, timeSeconds: 0 })
    // Visible area is 384x256 (floor plus 32 margin); 704x512 fits at scale 1 -> floor(1.83) = 1.
    const { scale, offset } = renderer.camera()
    expect(scale).toBe(1)
    const world = renderer.screenToWorld({
      x: viewport.clientOrigin.x + offset.x + 40,
      y: viewport.clientOrigin.y + offset.y + 60,
    })
    expect(world.x).toBeCloseTo(40)
    expect(world.y).toBeCloseTo(60)
  })
})
