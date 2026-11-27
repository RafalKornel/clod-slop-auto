import { describe, expect, it } from 'vitest'
import { Subagent } from '../core'
import type { ModelKind, SubagentData } from '../core'
import { spawnSubagent } from './subagent-spawn'
import { makeClod, makeState, makeSubagent } from './testing'
import { DEFAULT_GAME_TUNING as tuning } from './tuning'

const ORIGIN = { x: 30, y: 40 }
const limited = { ...tuning, subagents: { ...tuning.subagents, limitAlive: true } }
const unlimited = { ...tuning, subagents: { ...tuning.subagents, limitAlive: false } }

/** `count` alive subagents of `model`, numbered from `from`. */
function crew(model: ModelKind, count: number, from: number, ownerId: SubagentData['ownerId'] = 'clod-1') {
  return Array.from({ length: count }, (_, index) =>
    makeSubagent({ id: `subagent-${from + index}`, model, ownerId }),
  )
}

/** A random source that counts its draws. */
function counted(value: number) {
  let draws = 0
  return {
    random: () => {
      draws += 1
      return value
    },
    draws: () => draws,
  }
}

describe('spawnSubagent', () => {
  it('adds a new subagent at the origin with a full lifetime, consuming an entity number', () => {
    const owner = makeClod()
    const source = counted(0)
    const result = spawnSubagent(makeState({ nextEntityNumber: 7 }), owner, ORIGIN, tuning, source.random)
    expect(result.state.subagents).toEqual([
      new Subagent({
        id: 'subagent-7',
        ownerId: 'clod-1',
        model: 'haiku',
        position: ORIGIN,
        target: ORIGIN,
        remainingSeconds: tuning.subagents.models.haiku.lifetimeSeconds,
      }),
    ])
    expect(result.state.nextEntityNumber).toBe(8)
    expect(result.spawnedIds).toEqual(['subagent-7'])
    expect(result.events).toEqual([
      { kind: 'subagent-spawned', subagentId: 'subagent-7', ownerId: 'clod-1', model: 'haiku' },
    ])
    expect(source.draws()).toBe(1)
  })

  it('picks every free slot with equal chance', () => {
    // Ultra: 12 haiku, 6 sonnet, 2 opus, 1 fable: 21 slots.
    const owner = makeClod({ tier: 'ultra' })
    const state = makeState({ clods: [owner] })
    const picked = Array.from({ length: 21 }, (_, slot) => {
      const result = spawnSubagent(state, owner, ORIGIN, tuning, () => (slot + 0.5) / 21)
      return result.state.subagents[0]?.model
    })
    const count = (model: ModelKind) => picked.filter((candidate) => candidate === model).length
    expect([count('haiku'), count('sonnet'), count('opus'), count('fable')]).toEqual([12, 6, 2, 1])
  })

  it('leaves out the slots already taken', () => {
    // Pro: 3 haiku, 1 sonnet. With the haiku full, only the sonnet slot is left.
    const owner = makeClod({ tier: 'pro' })
    const state = makeState({ clods: [owner], subagents: crew('haiku', 3, 10) })
    const result = spawnSubagent(state, owner, ORIGIN, limited, () => 0)
    expect(result.state.subagents.at(-1)?.model).toBe('sonnet')
  })

  it('does not count another Clod\'s subagents', () => {
    const owner = makeClod()
    const state = makeState({ subagents: crew('haiku', 1, 10, 'clod-2') })
    expect(spawnSubagent(state, owner, ORIGIN, limited, () => 0).spawnedIds).toHaveLength(1)
  })

  it('spawns nothing and draws nothing without a free slot', () => {
    const owner = makeClod()
    const state = makeState({ subagents: crew('haiku', 1, 10) })
    const source = counted(0)
    const result = spawnSubagent(state, owner, ORIGIN, limited, source.random)
    expect(result).toEqual({ state, events: [], spawnedIds: [] })
    expect(source.draws()).toBe(0)
  })

  it('never counts an overfull model as negative slots', () => {
    // A free Clod holding two sonnets (it has no sonnet slot) still has its haiku slot.
    const owner = makeClod()
    const state = makeState({ subagents: crew('sonnet', 2, 10) })
    const result = spawnSubagent(state, owner, ORIGIN, limited, () => 0.99)
    expect(result.state.subagents.at(-1)?.model).toBe('haiku')
  })

  it('picks the last slot for a draw of 1', () => {
    const owner = makeClod({ tier: 'ultra' })
    const result = spawnSubagent(makeState({ clods: [owner] }), owner, ORIGIN, tuning, () => 1)
    expect(result.state.subagents[0]?.model).toBe('fable')
  })

  it('with no limit, spawns past the tier numbers, still only models the tier has', () => {
    const owner = makeClod()
    const state = makeState({ subagents: crew('haiku', 30, 10) })
    const result = spawnSubagent(state, owner, ORIGIN, unlimited, () => 0.99)
    expect(result.state.subagents).toHaveLength(31)
    expect(result.state.subagents.at(-1)?.model).toBe('haiku')
  })
})
