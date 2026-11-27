import { describe, expect, it } from 'vitest'
import { createDomHandlers, isTextEntryTarget } from './dom-handlers'
import { createInputState } from './input-state'

const toWorld = (p: { x: number; y: number }) => ({ x: p.x, y: p.y })

class FakeElement extends EventTarget {
  readonly tagName: string
  readonly isContentEditable: boolean
  readonly type: string

  constructor(tagName: string, isContentEditable: boolean, type = 'text') {
    super()
    this.tagName = tagName
    this.type = type
    this.isContentEditable = isContentEditable
  }
}

function keyEvent(code: string, target: EventTarget | null) {
  const calls = { prevented: 0 }
  return {
    calls,
    event: {
      code,
      target,
      preventDefault: () => {
        calls.prevented += 1
      },
    },
  }
}

describe('isTextEntryTarget', () => {
  it('detects text fields and editable content only', () => {
    expect(isTextEntryTarget(new FakeElement('INPUT', false))).toBe(true)
    expect(isTextEntryTarget(new FakeElement('textarea', false))).toBe(true)
    expect(isTextEntryTarget(new FakeElement('DIV', true))).toBe(true)
    expect(isTextEntryTarget(new FakeElement('DIV', false))).toBe(false)
    expect(isTextEntryTarget(new FakeElement('SELECT', false))).toBe(true)
    expect(isTextEntryTarget(new FakeElement('BUTTON', false))).toBe(false)
    expect(isTextEntryTarget(new FakeElement('INPUT', false, 'checkbox'))).toBe(false)
    expect(isTextEntryTarget(new FakeElement('INPUT', false, 'RANGE'))).toBe(false)
    expect(isTextEntryTarget(new FakeElement('INPUT', false, 'password'))).toBe(true)
    expect(isTextEntryTarget(new EventTarget())).toBe(false)
    expect(isTextEntryTarget(null)).toBe(false)
  })
})

describe('createDomHandlers', () => {
  it('feeds bound keys and prevents the browser default', () => {
    const input = createInputState(toWorld)
    const handlers = createDomHandlers(input)
    const { event, calls } = keyEvent('KeyE', new FakeElement('BODY', false))
    handlers.keyDown(event)
    expect(calls.prevented).toBe(1)
    expect(input.takeActions()).toEqual([{ kind: 'interact' }])
  })

  it('ignores key presses while a text field has focus', () => {
    const input = createInputState(toWorld)
    const handlers = createDomHandlers(input)
    for (const code of ['KeyE', 'Space', 'KeyW']) {
      const { event, calls } = keyEvent(code, new FakeElement('INPUT', false))
      handlers.keyDown(event)
      expect(calls.prevented).toBe(0)
    }
    expect(input.takeActions()).toEqual([])
  })

  it('still releases keys when focus moved into a text field', () => {
    const input = createInputState(toWorld)
    const handlers = createDomHandlers(input)
    handlers.keyDown(keyEvent('KeyD', null).event)
    handlers.keyUp(keyEvent('KeyD', new FakeElement('INPUT', false)).event)
    expect(input.takeActions()).toEqual([])
  })

  it('turns a primary click into a point whip at click time', () => {
    const input = createInputState(toWorld)
    const handlers = createDomHandlers(input)
    handlers.mouseDown({ button: 0, clientX: 10, clientY: 20 })
    handlers.mouseUp({ button: 0, clientX: 10, clientY: 20 })
    expect(input.takeActions()).toEqual([
      { kind: 'whip', aim: { kind: 'point', target: { x: 10, y: 20 } } },
    ])
    handlers.mouseDown({ button: 2, clientX: 1, clientY: 1 })
    expect(input.takeActions()).toEqual([])
  })

  it('releases everything on blur', () => {
    const input = createInputState(toWorld)
    const handlers = createDomHandlers(input)
    handlers.keyDown(keyEvent('KeyD', null).event)
    handlers.blur()
    expect(input.takeActions()).toEqual([])
  })
})
