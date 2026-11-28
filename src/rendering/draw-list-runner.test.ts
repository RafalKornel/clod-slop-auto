import { describe, expect, it } from 'vitest'
import { getSpriteImage } from '../assets'
import { IDENTITY_CAMERA } from './camera'
import type { Camera } from './camera'
import { runDrawList } from './draw-list-runner'
import { makeRecordingSurface } from './test-fixtures'

const VIEWPORT = { width: 100, height: 100, clientOrigin: { x: 0, y: 0 } }

describe('runDrawList sprites', () => {
  it('draws the cached image once at its opacity, then restores full opacity', () => {
    const surface = makeRecordingSurface(VIEWPORT)
    runDrawList(surface, IDENTITY_CAMERA, [
      {
        kind: 'sprite',
        sprite: 'subagent-haiku-0',
        bounds: { x: 0, y: 0, width: 16, height: 16 },
        flipX: true,
        alpha: 0.5,
      },
    ])
    expect(surface.calls).toEqual([
      { method: 'setAlpha', args: [0.5] },
      { method: 'drawPixelImage', args: [getSpriteImage('subagent-haiku-0'), 0, 0, 16, 16, true] },
      { method: 'setAlpha', args: [1] },
    ])
  })

  it('snaps the sprite rectangle to whole screen pixels', () => {
    const surface = makeRecordingSurface(VIEWPORT)
    const camera: Camera = { ...IDENTITY_CAMERA, scale: 1.5 }
    runDrawList(surface, camera, [
      {
        kind: 'sprite',
        sprite: 'troll-walk-0',
        bounds: { x: 1, y: 3, width: 11, height: 11 },
        flipX: false,
        alpha: 1,
      },
    ])
    const draw = surface.calls.find((call) => call.method === 'drawPixelImage')
    expect(draw?.args.slice(1)).toEqual([2, 5, 16, 16, false])
  })
})

describe('runDrawList sprite parts', () => {
  it('draws the source rectangle of the image into the scaled screen rectangle', () => {
    const surface = makeRecordingSurface(VIEWPORT)
    const camera: Camera = { scale: 2, offset: { x: 10, y: 0 } }
    const source = { x: 0, y: 8, width: 32, height: 24 }
    runDrawList(surface, camera, [
      { kind: 'sprite-part', sprite: 'floor-deck', source, bounds: { x: 0, y: 360, width: 32, height: 24 } },
    ])
    expect(surface.calls).toEqual([
      { method: 'drawPixelImagePart', args: [getSpriteImage('floor-deck'), source, 10, 720, 64, 48] },
    ])
  })
})

describe('runDrawList sprite shadows', () => {
  it('draws the silhouette in its colour into the scaled screen rectangle', () => {
    const surface = makeRecordingSurface(VIEWPORT)
    const camera: Camera = { scale: 2, offset: { x: 10, y: 0 } }
    runDrawList(surface, camera, [
      { kind: 'sprite-shadow', sprite: 'drum-kit', bounds: { x: 2, y: 3, width: 64, height: 40 }, color: '#000' },
    ])
    expect(surface.calls).toEqual([
      { method: 'drawPixelSilhouette', args: [getSpriteImage('drum-kit'), 14, 6, 128, 80, '#000', false] },
    ])
  })
})

describe('runDrawList sprite tints', () => {
  it('draws the mirrored silhouette at its opacity, then restores full opacity', () => {
    const surface = makeRecordingSurface(VIEWPORT)
    const camera: Camera = { scale: 2, offset: { x: 10, y: 0 } }
    const bounds = { x: 2, y: 3, width: 32, height: 32 }
    runDrawList(surface, camera, [
      { kind: 'sprite-tint', sprite: 'clod-working-0', bounds, flipX: true, color: '#f00', alpha: 0.4 },
    ])
    expect(surface.calls).toEqual([
      { method: 'setAlpha', args: [0.4] },
      { method: 'drawPixelSilhouette', args: [getSpriteImage('clod-working-0'), 14, 6, 64, 64, '#f00', true] },
      { method: 'setAlpha', args: [1] },
    ])
  })
})

describe('runDrawList rotated groups', () => {
  it('draws the inner commands turned about the pivot in screen pixels', () => {
    const surface = makeRecordingSurface(VIEWPORT)
    const camera: Camera = { scale: 2, offset: { x: 10, y: 0 } }
    runDrawList(surface, camera, [
      {
        kind: 'rotated',
        pivot: { x: 5, y: 6 },
        angle: 0.1,
        commands: [{ kind: 'rect', bounds: { x: 0, y: 0, width: 4, height: 4 }, color: '#000' }],
      },
    ])
    expect(surface.calls).toEqual([
      { method: 'drawRotated', args: [20, 12, 0.1] },
      { method: 'fillRect', args: [10, 0, 8, 8, '#000'] },
    ])
  })
})
