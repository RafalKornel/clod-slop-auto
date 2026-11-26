import { describe, expect, it } from 'vitest'
import { clientToWorld, fitCamera, screenToWorld, worldToScreen } from './camera'

const viewport = { width: 800, height: 600, clientOrigin: { x: 10, y: 20 } }

describe('fitCamera', () => {
  it('uses a whole-number scale when zooming in and centers the area', () => {
    const camera = fitCamera(viewport, { x: 0, y: 0, width: 300, height: 200 })
    expect(camera.scale).toBe(2)
    expect(camera.offset).toEqual({ x: 100, y: 100 })
  })

  it('shrinks fractionally when the area is bigger than the viewport', () => {
    const camera = fitCamera(viewport, { x: 0, y: 0, width: 1600, height: 600 })
    expect(camera.scale).toBe(0.5)
  })

  it('accounts for an area that does not start at the origin', () => {
    const camera = fitCamera(viewport, { x: -32, y: -32, width: 400, height: 300 })
    expect(worldToScreen(camera, { x: -32, y: -32 })).toEqual({ x: 0, y: 0 })
  })
})

describe('world and screen conversion', () => {
  const camera = fitCamera(viewport, { x: 0, y: 0, width: 300, height: 200 })

  it('round-trips', () => {
    const point = { x: 123.5, y: 45 }
    const back = screenToWorld(camera, worldToScreen(camera, point))
    expect(back.x).toBeCloseTo(point.x)
    expect(back.y).toBeCloseTo(point.y)
  })

  it('maps client coordinates through the canvas origin', () => {
    const client = { x: 10 + 100, y: 20 + 100 }
    expect(clientToWorld(camera, viewport, client)).toEqual({ x: 0, y: 0 })
  })
})
