import { describe, expect, it } from 'vitest'
import { chooseZoom, clientToWorld, followCamera, screenToWorld, worldToScreen } from './camera'

const viewport = { width: 800, height: 600, clientOrigin: { x: 10, y: 20 } }

describe('chooseZoom', () => {
  it('gives 3x on a 1080p laptop viewport', () => {
    expect(chooseZoom({ width: 1700, height: 950 })).toBe(3)
    expect(chooseZoom({ width: 1900, height: 1080 })).toBe(3)
  })

  it('scales with height and never drops below 1', () => {
    expect(chooseZoom({ width: 3840, height: 2160 })).toBe(7)
    expect(chooseZoom({ width: 1280, height: 640 })).toBe(2)
    expect(chooseZoom({ width: 300, height: 100 })).toBe(1)
  })

  it('is limited by a narrow width', () => {
    expect(chooseZoom({ width: 500, height: 1000 })).toBe(2)
    expect(chooseZoom({ width: 200, height: 1000 })).toBe(1)
  })
})

describe('followCamera', () => {
  const area = { x: -32, y: -32, width: 1000, height: 800 }

  it('centers the focus when there is room on both sides', () => {
    const camera = followCamera(viewport, area, { x: 400, y: 300 }, 2)
    expect(worldToScreen(camera, { x: 400, y: 300 })).toEqual({ x: 400, y: 300 })
  })

  it('stops at the top-left edge of the area', () => {
    const camera = followCamera(viewport, area, { x: 0, y: 0 }, 2)
    expect(worldToScreen(camera, { x: -32, y: -32 })).toEqual({ x: 0, y: 0 })
  })

  it('stops at the bottom-right edge of the area', () => {
    const camera = followCamera(viewport, area, { x: 5000, y: 5000 }, 2)
    expect(worldToScreen(camera, { x: 968, y: 768 })).toEqual({ x: 800, y: 600 })
  })

  it('centers the area on an axis where it is smaller than the view', () => {
    const small = { x: 0, y: 0, width: 200, height: 1000 }
    const camera = followCamera(viewport, small, { x: 10, y: 500 }, 2)
    expect(camera.offset.x).toBe(200)
    expect(worldToScreen(camera, { x: 100, y: 500 }).x).toBe(400)
    expect(worldToScreen(camera, { x: 0, y: 500 }).y).toBe(300)
  })

  it('uses whole-pixel offsets when centering an odd leftover', () => {
    const camera = followCamera({ ...viewport, width: 801 }, { x: 0, y: 0, width: 200, height: 1000 }, { x: 0, y: 0 }, 2)
    expect(Number.isInteger(camera.offset.x)).toBe(true)
  })

  it('always uses whole-pixel offsets when following', () => {
    const camera = followCamera(viewport, area, { x: 401.37, y: 300.81 }, 3)
    expect(Number.isInteger(camera.offset.x)).toBe(true)
    expect(Number.isInteger(camera.offset.y)).toBe(true)
  })

  it('follows a changed area (office upgrade) without a stale clamp', () => {
    const before = followCamera(viewport, { x: 0, y: 0, width: 640, height: 360 }, { x: 600, y: 300 }, 2)
    const after = followCamera(viewport, { x: 0, y: 0, width: 960, height: 540 }, { x: 600, y: 300 }, 2)
    expect(after.offset.x).toBeLessThan(before.offset.x)
  })
})

describe('world and screen conversion', () => {
  const camera = followCamera(viewport, { x: 0, y: 0, width: 300, height: 200 }, { x: 150, y: 100 }, 2)

  it('round-trips', () => {
    const point = { x: 123.5, y: 45 }
    const back = screenToWorld(camera, worldToScreen(camera, point))
    expect(back.x).toBeCloseTo(point.x)
    expect(back.y).toBeCloseTo(point.y)
  })

  it('maps client coordinates through the canvas origin', () => {
    const origin = worldToScreen(camera, { x: 0, y: 0 })
    const client = { x: 10 + origin.x + 100, y: 20 + origin.y + 100 }
    expect(clientToWorld(camera, viewport, client)).toEqual({ x: 50, y: 50 })
  })
})
