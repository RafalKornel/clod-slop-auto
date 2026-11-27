import { describe, expect, it } from 'vitest'
import { createOfficeState } from '../../scenes'
import { snapshotOf } from './snapshot'

describe('snapshotOf', () => {
  it('keeps every field and survives a round trip', () => {
    const state = createOfficeState()
    const snapshot = snapshotOf(state)
    expect(snapshot).toEqual(JSON.parse(JSON.stringify(snapshot)))
    expect(Object.keys(Object(snapshot)).sort()).toEqual(Object.keys(state).sort())
    expect(snapshot).toMatchObject({ tokens: 0, clods: [{ id: 'clod-1', tier: 'free' }] })
  })
})
