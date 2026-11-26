import { describe, expect, it } from 'vitest'
import { attachUnlockOnGesture } from './unlock-on-gesture'
import type { GestureTarget } from './unlock-on-gesture'

function fakeTarget() {
  const listeners = new Map<string, () => void>()
  const target: GestureTarget = {
    addEventListener: (type, listener) => {
      listeners.set(type, listener)
    },
    removeEventListener: (type) => {
      listeners.delete(type)
    },
  }
  return { target, listeners }
}

describe('attachUnlockOnGesture', () => {
  it('unlocks once on the first gesture and removes listeners', () => {
    const { target, listeners } = fakeTarget()
    let count = 0
    attachUnlockOnGesture(target, () => {
      count += 1
    })
    expect(listeners.size).toBeGreaterThan(0)
    listeners.get('keydown')?.()
    expect(count).toBe(1)
    expect(listeners.size).toBe(0)
  })

  it('can be detached before any gesture', () => {
    const { target, listeners } = fakeTarget()
    const detach = attachUnlockOnGesture(target, () => {})
    detach()
    expect(listeners.size).toBe(0)
  })
})
