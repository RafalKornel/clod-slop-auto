import { describe, expect, it } from 'vitest'
import { Clod } from '../../core'
import { makeState } from '../test-state'
import { worldRects } from './world-rects'

const NONE = { kind: 'none' } as const

describe('worldRects', () => {
  it('lights a working Clod and its desk', () => {
    const state = makeState('clod', {})
    const rects = worldRects(state, 'subject', { kind: 'clod', clodId: 'clod-0' })
    const desk = worldRects(state, 'subject', { kind: 'desk', deskId: 'desk-0' })
    expect(rects).toHaveLength(2)
    expect(rects.slice(1)).toEqual(desk)
  })

  it('finds nothing for a subject that is gone', () => {
    const state = makeState('clod', {})
    expect(worldRects(state, 'subject', { kind: 'enemy', enemyId: 'enemy-9' })).toEqual([])
  })

  it('finds an empty desk only while there is one', () => {
    const free = makeState('clod', { clods: [] })
    expect(worldRects(free, 'empty-desk', NONE)).toHaveLength(1)
    const full = free.withClods(
      free.office.desks.map(
        (desk, index) =>
          new Clod({
            id: `clod-${index}`,
            deskId: desk.id,
            tier: 'free',
            motivation: 1,
            activity: { kind: 'working' },
            frenzy: { kind: 'calm' },
          }),
      ),
    )
    expect(worldRects(full, 'empty-desk', NONE)).toEqual([])
  })
})
