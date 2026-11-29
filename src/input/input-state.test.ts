import { describe, expect, it } from 'vitest'
import { createInputState } from './input-state'

const toWorld = (p: { x: number; y: number }) => ({ x: p.x / 2, y: p.y / 2 })

describe('createInputState', () => {
  it('returns no actions when idle', () => {
    expect(createInputState(toWorld).takeActions()).toEqual([])
  })

  it('returns held movement on every call', () => {
    const input = createInputState(toWorld)
    input.keyDown('KeyD')
    const expected = [{ kind: 'move', direction: { x: 1, y: 0 } }]
    expect(input.takeActions()).toEqual(expected)
    expect(input.takeActions()).toEqual(expected)
    input.keyUp('KeyD')
    expect(input.takeActions()).toEqual([])
  })

  it('normalizes diagonals and cancels opposing keys', () => {
    const input = createInputState(toWorld)
    input.keyDown('KeyW')
    input.keyDown('ArrowRight')
    const [action] = input.takeActions()
    expect(action?.kind).toBe('move')
    if (action?.kind === 'move') {
      expect(Math.hypot(action.direction.x, action.direction.y)).toBeCloseTo(1)
    }
    input.keyUp('KeyW')
    input.keyDown('KeyA')
    expect(input.takeActions()).toEqual([])
  })

  it('returns a facing whip once per press', () => {
    const input = createInputState(toWorld)
    input.keyDown('Space')
    input.keyUp('Space')
    expect(input.takeActions()).toEqual([{ kind: 'whip', aim: { kind: 'facing' } }])
    expect(input.takeActions()).toEqual([])
  })

  it('reports the whip as held every step while Space or the mouse button is down', () => {
    const input = createInputState(toWorld)
    input.keyDown('Space')
    expect(input.takeActions()).toEqual([{ kind: 'whip', aim: { kind: 'facing' } }, { kind: 'whip-held' }])
    expect(input.takeActions()).toEqual([{ kind: 'whip-held' }])
    input.keyUp('Space')
    expect(input.takeActions()).toEqual([])
    input.mouseDown(0, { x: 0, y: 0 })
    input.takeActions()
    expect(input.takeActions()).toEqual([{ kind: 'whip-held' }])
    input.mouseUp(2)
    expect(input.takeActions()).toEqual([{ kind: 'whip-held' }])
    input.mouseUp(0)
    expect(input.takeActions()).toEqual([])
  })

  it('lets go of a held whip when everything is released', () => {
    const input = createInputState(toWorld)
    input.keyDown('Space')
    input.mouseDown(0, { x: 0, y: 0 })
    input.takeActions()
    input.releaseAll()
    expect(input.takeActions()).toEqual([])
  })

  it('ignores key auto-repeat for one-off presses but allows a new press', () => {
    const input = createInputState(toWorld)
    input.keyDown('KeyE')
    input.takeActions()
    input.keyDown('KeyE')
    expect(input.takeActions()).toEqual([])
    input.keyUp('KeyE')
    input.keyDown('KeyE')
    expect(input.takeActions()).toEqual([{ kind: 'interact' }])
  })

  it('converts a primary click to a world point aim at press time', () => {
    const input = createInputState(toWorld)
    input.mouseDown(0, { x: 100, y: 40 })
    input.mouseUp(0)
    expect(input.takeActions()).toEqual([
      { kind: 'whip', aim: { kind: 'point', target: { x: 50, y: 20 } } },
    ])
    expect(input.takeActions()).toEqual([])
  })

  it('ignores other mouse buttons', () => {
    const input = createInputState(toWorld)
    input.mouseDown(2, { x: 1, y: 1 })
    expect(input.takeActions()).toEqual([])
  })

  it('merges multiple presses into at most one whip per step, last aim wins', () => {
    const input = createInputState(toWorld)
    input.keyDown('Space')
    input.mouseDown(0, { x: 2, y: 2 })
    expect(input.takeActions()).toEqual([
      { kind: 'whip', aim: { kind: 'point', target: { x: 1, y: 1 } } },
      { kind: 'whip-held' },
    ])
  })

  it('combines move, whip and interact in one step', () => {
    const input = createInputState(toWorld)
    input.keyDown('KeyS')
    input.keyDown('Space')
    input.keyDown('KeyE')
    expect(input.takeActions().map((a) => a.kind)).toEqual(['move', 'whip', 'whip-held', 'interact'])
  })

  it('releaseAll stops held movement', () => {
    const input = createInputState(toWorld)
    input.keyDown('KeyW')
    input.releaseAll()
    expect(input.takeActions()).toEqual([])
  })
})

describe('touch controls', () => {
  it('moves while the stick is pushed, at the same speed as the keys', () => {
    const input = createInputState(toWorld)
    input.moveStick({ x: 0.5, y: 0.5 })
    const touched = input.takeActions()
    expect(input.takeActions()).toEqual(touched)
    input.releaseStick()
    expect(input.takeActions()).toEqual([])
    input.keyDown('KeyD')
    input.keyDown('KeyS')
    expect(input.takeActions()).toEqual(touched)
  })

  it('whips once per press toward the facing direction, and holds until released', () => {
    const input = createInputState(toWorld)
    input.pressTouchWhip()
    expect(input.takeActions()).toEqual([{ kind: 'whip', aim: { kind: 'facing' } }, { kind: 'whip-held' }])
    expect(input.takeActions()).toEqual([{ kind: 'whip-held' }])
    input.releaseTouchWhip()
    expect(input.takeActions()).toEqual([])
  })

  it('interacts once per press', () => {
    const input = createInputState(toWorld)
    input.pressTouchInteract()
    expect(input.takeActions()).toEqual([{ kind: 'interact' }])
    expect(input.takeActions()).toEqual([])
  })

  it('lets go of the stick and the whip when everything is released', () => {
    const input = createInputState(toWorld)
    input.moveStick({ x: 1, y: 0 })
    input.pressTouchWhip()
    input.takeActions()
    input.releaseAll()
    expect(input.takeActions()).toEqual([])
  })
})
