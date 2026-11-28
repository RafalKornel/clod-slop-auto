import { describe, expect, it } from 'vitest'
import { Clod, DmcaAgent, Subagent, TIER_ORDER, Troll } from '../core'
import type { ClodActivity, ClodId, EnemyActivity, EnemyData, SubscriptionTier } from '../core'
import { CLAUDE_SLOTS, deriveClaudePanel } from './claude-panel-model'
import type { ClaudeFace, ClaudeSlot } from './claude-panel-model'
import { makeState } from './test-state'

function clod(
  id: ClodId,
  activity: ClodActivity = { kind: 'working' },
  tier: SubscriptionTier = 'free',
): Clod {
  return new Clod({
    id,
    deskId: 'desk-0',
    tier,
    motivation: 1,
    activity,
    frenzy: { kind: 'calm' },
  })
}

function enemyData(activity: EnemyActivity): EnemyData {
  return {
    id: 'enemy-1',
    position: { x: 0, y: 0 },
    radius: 8,
    health: 1,
    maxHealth: 1,
    activity,
    secondsUntilAttack: 0,
    push: { kind: 'none' },
  }
}

function troll(activity: EnemyActivity): Troll {
  return new Troll({ ...enemyData(activity), variant: 'eta-guy', level: 1 })
}

function spamming(clodId: ClodId): Troll {
  return troll({ kind: 'spamming', clodId, secondsUntilHit: 1 })
}

const AT = { x: 0, y: 0 }
const FLEEING: ClodActivity = { kind: 'fleeing', position: AT, heading: 0, secondsUntilTurn: 1 }
const RETURNING: ClodActivity = { kind: 'returning', position: AT }
const RATE_LIMITED: ClodActivity = { kind: 'rate-limited', remainingSeconds: 1, position: null }

type TakenSlot = Extract<ClaudeSlot, { kind: 'claude' }>

function taken(...args: Parameters<typeof makeState>): readonly TakenSlot[] {
  return deriveClaudePanel(makeState(...args)).filter((slot) => slot.kind === 'claude')
}

function faces(...args: Parameters<typeof makeState>): readonly ClaudeFace[] {
  return taken(...args).map((slot) => slot.face)
}

describe('deriveClaudePanel face', () => {
  it.each<[ClaudeFace, ClodActivity]>([
    ['working', { kind: 'working' }],
    ['fleeing', FLEEING],
    ['returning', RETURNING],
    ['rate-limited', RATE_LIMITED],
  ])('shows %s from the activity', (face, activity) => {
    expect(faces('tv', { clods: [clod('clod-0', activity)] })).toEqual([face])
  })

  it('shows being-attacked only for the Clod an enemy is spamming', () => {
    const state = { clods: [clod('clod-0'), clod('clod-1')], enemies: [spamming('clod-1')] }
    expect(faces('tv', state)).toEqual(['working', 'being-attacked'])
  })

  it('shows being-attacked for a spammed rate-limited Clod', () => {
    const state = { clods: [clod('clod-0', RATE_LIMITED)], enemies: [spamming('clod-0')] }
    expect(faces('tv', state)).toEqual(['being-attacked'])
  })

  it.each<[ClaudeFace, ClodActivity]>([
    ['fleeing', FLEEING],
    ['returning', RETURNING],
  ])('keeps %s while an enemy is still spamming', (face, activity) => {
    const state = { clods: [clod('clod-0', activity)], enemies: [spamming('clod-0')] }
    expect(faces('tv', state)).toEqual([face])
  })

  it('does not count an enemy that is still walking to the Clod', () => {
    const walker = troll({ kind: 'walking', target: AT, clodId: 'clod-0' })
    expect(faces('tv', { enemies: [walker] })).toEqual(['working'])
  })

  it('does not count an enemy at the TV', () => {
    const agent = new DmcaAgent({ ...enemyData({ kind: 'at-tv' }), level: 1, stealTick: { seconds: 0, share: 0 } })
    expect(faces('tv', { enemies: [agent] })).toEqual(['working'])
  })

  it.each<[string, ClodActivity]>([
    ['working', { kind: 'working' }],
    ['rate-limited', RATE_LIMITED],
  ])('shows frenzy over %s', (_, activity) => {
    const frenzied = clod('clod-0', activity).startFrenzy(6)
    expect(faces('tv', { clods: [frenzied] })).toEqual(['frenzy'])
  })

  it('keeps the frenzy mark under another face, and not during a cooldown', () => {
    const frenzied = clod('clod-0', RETURNING).startFrenzy(6)
    const cooling = clod('clod-1').startFrenzy(6).endFrenzy(6)
    const slots = taken('tv', { clods: [frenzied, cooling] })
    expect(slots.map((slot) => [slot.face, slot.frenzied])).toEqual([
      ['returning', true],
      ['working', false],
    ])
  })
})

describe('deriveClaudePanel level and slots', () => {
  it('numbers the tiers from 1', () => {
    const clods = TIER_ORDER.map((tier, i) => clod(`clod-${i}`, { kind: 'working' }, tier))
    expect(taken('tv', { clods }).map((slot) => slot.level)).toEqual([1, 2, 3, 4, 5, 6])
  })

  it('fills the first slot and leaves the rest empty', () => {
    const slots = deriveClaudePanel(makeState('tv', {}))
    expect(slots.map((slot) => slot.kind)).toEqual([
      'claude',
      'empty',
      'empty',
      'empty',
      'empty',
      'empty',
    ])
  })

  it('fills every slot with six Clods, in order', () => {
    const clods = Array.from({ length: CLAUDE_SLOTS }, (_, i) => clod(`clod-${i}`))
    expect(taken('tv', { clods }).map((slot) => slot.id)).toEqual(clods.map((c) => c.id))
  })

  it('fills another slot after a Clod is added', () => {
    const state = makeState('tv', {}).addClod(clod('clod-10'))
    const slots = deriveClaudePanel(state)
    expect(slots).toHaveLength(CLAUDE_SLOTS)
    expect(slots.flatMap((slot) => (slot.kind === 'claude' ? [slot.id] : []))).toEqual([
      'clod-0',
      'clod-10',
    ])
  })

  it('gives subagents no slot', () => {
    const subagent = new Subagent({
      id: 'subagent-1',
      ownerId: 'clod-0',
      model: 'haiku',
      position: AT,
      target: AT,
      remainingSeconds: 1,
    })
    expect(taken('tv', { subagents: [subagent] })).toHaveLength(1)
  })
})
