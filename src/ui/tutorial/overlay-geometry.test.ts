import { describe, expect, it } from 'vitest'
import { overlaps, placeArrow, placeCard } from './overlay-geometry'

const viewport = { width: 1000, height: 800 }
const card = { width: 300, height: 200 }

describe('placeArrow', () => {
  it('points down at a target from above', () => {
    const place = placeArrow({ x: 480, y: 400, width: 40, height: 40 }, false, viewport)
    expect(place).toEqual({ tip: { x: 500, y: 390 }, angle: 90 })
  })

  it('points up at a target near the top', () => {
    const place = placeArrow({ x: 480, y: 20, width: 40, height: 40 }, false, viewport)
    expect(place).toEqual({ tip: { x: 500, y: 70 }, angle: -90 })
  })

  it('points right at a HUD part from its left', () => {
    const place = placeArrow({ x: 700, y: 20, width: 200, height: 40 }, true, viewport)
    expect(place).toEqual({ tip: { x: 690, y: 40 }, angle: 0 })
  })

  it('points up at a HUD part with no room on its left', () => {
    const place = placeArrow({ x: 40, y: 20, width: 340, height: 60 }, true, viewport)
    expect(place).toEqual({ tip: { x: 210, y: 90 }, angle: -90 })
  })

  it('waits at the screen edge and turns towards a target off screen', () => {
    const place = placeArrow({ x: 480, y: -500, width: 40, height: 40 }, false, viewport)
    expect(place.tip).toEqual({ x: 500, y: 56 })
    expect(place.angle).toBeCloseTo(-90)
  })
})

describe('overlaps', () => {
  it('is false for rects that only touch', () => {
    const a = { x: 0, y: 0, width: 10, height: 10 }
    expect(overlaps(a, { x: 10, y: 0, width: 10, height: 10 })).toBe(false)
    expect(overlaps(a, { x: 9, y: 9, width: 10, height: 10 })).toBe(true)
  })
})

describe('placeCard', () => {
  it('sits left of a HUD part', () => {
    const hud = { x: 700, y: 20, width: 280, height: 60 }
    expect(placeCard({ viewport, card, hudTarget: [hud], lit: [hud] })).toEqual({ x: 320, y: 20 })
  })

  it('sits bottom middle by default', () => {
    expect(placeCard({ viewport, card, hudTarget: [], lit: [] })).toEqual({ x: 350, y: 584 })
  })

  it('moves to the top rather than cover something lit', () => {
    const lit = [{ x: 480, y: 650, width: 40, height: 40 }]
    expect(placeCard({ viewport, card, hudTarget: [], lit })).toEqual({ x: 350, y: 16 })
  })

  it('goes to the middle when there is no room left of the HUD part', () => {
    const hud = { x: 100, y: 20, width: 280, height: 60 }
    expect(placeCard({ viewport, card, hudTarget: [hud], lit: [hud] }).y).toBe(584)
  })
})
