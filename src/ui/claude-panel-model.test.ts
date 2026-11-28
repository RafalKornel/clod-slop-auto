import { describe, expect, it } from 'vitest'
import { Clod, DmcaAgent, Subagent, TIER_ORDER, Troll } from '../core'
import type { ClodActivity, ClodId, EnemyActivity, EnemyData, SubscriptionTier } from '../core'
import { deriveClaudePanel } from './claude-panel-model'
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

function statusLabels(...args: Parameters<typeof makeState>): readonly string[] {
  return deriveClaudePanel(makeState(...args)).rows.map((row) => row.statusLabel)
}

describe('deriveClaudePanel status', () => {
  it.each<[string, ClodActivity]>([
    ['Working', { kind: 'working' }],
    ['Fleeing', FLEEING],
    ['Returning', RETURNING],
    ['Rate limited', RATE_LIMITED],
  ])('shows %s from the activity', (label, activity) => {
    expect(statusLabels('tv', { clods: [clod('clod-0', activity)] })).toEqual([label])
  })

  it('shows Being attacked only for the Clod an enemy is spamming', () => {
    const state = { clods: [clod('clod-0'), clod('clod-1')], enemies: [spamming('clod-1')] }
    expect(statusLabels('tv', state)).toEqual(['Working', 'Being attacked'])
  })

  it('shows Being attacked for a spammed rate-limited Clod', () => {
    const state = { clods: [clod('clod-0', RATE_LIMITED)], enemies: [spamming('clod-0')] }
    expect(statusLabels('tv', state)).toEqual(['Being attacked'])
  })

  it.each<[string, ClodActivity]>([
    ['Fleeing', FLEEING],
    ['Returning', RETURNING],
  ])('keeps %s while an enemy is still spamming', (label, activity) => {
    const state = { clods: [clod('clod-0', activity)], enemies: [spamming('clod-0')] }
    expect(statusLabels('tv', state)).toEqual([label])
  })

  it('does not count an enemy that is still walking to the Clod', () => {
    const walker = troll({ kind: 'walking', target: AT, clodId: 'clod-0' })
    expect(statusLabels('tv', { enemies: [walker] })).toEqual(['Working'])
  })

  it('does not count an enemy at the TV', () => {
    const agent = new DmcaAgent({ ...enemyData({ kind: 'at-tv' }), level: 1, stealTick: { seconds: 0, share: 0 } })
    expect(statusLabels('tv', { enemies: [agent] })).toEqual(['Working'])
  })

  it('marks frenzy beside the status, and not a cooldown', () => {
    const frenzied = clod('clod-0', RETURNING).startFrenzy(6)
    const cooling = clod('clod-1').startFrenzy(6).endFrenzy(6)
    const { rows } = deriveClaudePanel(makeState('tv', { clods: [frenzied, cooling] }))
    expect(rows.map((row) => [row.statusLabel, row.frenzied])).toEqual([
      ['Returning', true],
      ['Working', false],
    ])
  })
})

describe('deriveClaudePanel tier and count', () => {
  it('names every tier', () => {
    const clods = TIER_ORDER.map((tier, i) => clod(`clod-${i}`, { kind: 'working' }, tier))
    const { rows } = deriveClaudePanel(makeState('tv', { clods }))
    expect(rows.map((row) => row.tierLabel)).toEqual([
      'Free',
      'Pro',
      'Max',
      'Ultra',
      'Mythical',
      'AGI',
    ])
  })

  it('says "1 Claude" for one Clod', () => {
    const view = deriveClaudePanel(makeState('tv', {}))
    expect(view.countLabel).toBe('1 Claude')
    expect(view.rows).toHaveLength(1)
  })

  it('says "6 Claudes" for six Clods, in order', () => {
    const clods = Array.from({ length: 6 }, (_, i) => clod(`clod-${i}`))
    const view = deriveClaudePanel(makeState('tv', { clods }))
    expect(view.countLabel).toBe('6 Claudes')
    expect(view.rows.map((row) => row.id)).toEqual(clods.map((c) => c.id))
  })

  it('updates after a Clod is added', () => {
    const state = makeState('tv', {}).addClod(clod('clod-10'))
    const view = deriveClaudePanel(state)
    expect(view.countLabel).toBe('2 Claudes')
    expect(view.rows.map((row) => row.id)).toEqual(['clod-0', 'clod-10'])
  })

  it('does not count subagents', () => {
    const subagent = new Subagent({
      id: 'subagent-1',
      ownerId: 'clod-0',
      model: 'haiku',
      position: AT,
      target: AT,
      remainingSeconds: 1,
    })
    expect(deriveClaudePanel(makeState('tv', { subagents: [subagent] })).countLabel).toBe('1 Claude')
  })
})
