import { describe, expect, it } from 'vitest'
import { Clod, DmcaAgent, Subagent, TIER_ORDER, Troll } from '../core'
import type {
  ClodActivity,
  ClodId,
  EnemyActivity,
  EnemyData,
  GameState,
  SubscriptionTier,
} from '../core'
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
    activity,    push: { kind: 'none' },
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

const hitInterval = () => 1

function panel(state: GameState, reach = Infinity): readonly ClaudeSlot[] {
  return deriveClaudePanel(state, reach, hitInterval)
}

function taken(...args: Parameters<typeof makeState>): readonly TakenSlot[] {
  return panel(makeState(...args)).filter((slot) => slot.kind === 'claude')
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

  it('keeps the frenzy tone under another face, and not during a cooldown', () => {
    const frenzied = clod('clod-0', RETURNING).startFrenzy(6)
    const cooling = clod('clod-1').startFrenzy(6).endFrenzy(6)
    const slots = taken('tv', { clods: [frenzied, cooling] })
    expect(slots.map((slot) => [slot.face, slot.tone])).toEqual([
      ['returning', 'frenzy'],
      ['working', 'regular'],
    ])
  })
})

describe('deriveClaudePanel fill and nearest', () => {
  it('reddens only the spammed Clod', () => {
    const state = { clods: [clod('clod-0'), clod('clod-1')], enemies: [spamming('clod-1')] }
    expect(taken('tv', state).map((slot) => slot.hurt > 0)).toEqual([false, true])
  })

  it('passes the motivation on', () => {
    const clods = [clod('clod-0').withMotivation(0.4)]
    expect(taken('tv', { clods }).map((slot) => slot.motivation)).toEqual([0.4])
  })

  it('paints a fleeing Clod as running, even in frenzy', () => {
    const clods = [clod('clod-0', FLEEING), clod('clod-1', FLEEING).startFrenzy(6)]
    expect(taken('tv', { clods }).map((slot) => slot.tone)).toEqual(['running', 'running'])
  })

  it('marks only the Clod closest to the player, seated or not', () => {
    // The player stands at the TV, at x 410.
    const far: ClodActivity = { kind: 'returning', position: { x: 0, y: 10 } }
    const near: ClodActivity = { kind: 'returning', position: { x: 300, y: 10 } }
    const clods = [clod('clod-0', far), clod('clod-1', near)]
    expect(taken('tv', { clods }).map((slot) => slot.nearest)).toEqual([false, true])
  })

  it.each([
    [110, [true]],
    [109, [false]],
  ])('marks a Clod 110 away with a reach of %i: %j', (reach, marked) => {
    const position = { x: 300, y: 10 }
    const state = makeState('tv', { clods: [clod('clod-0', { kind: 'returning', position })] })
    const slots = panel(state, reach).filter((slot) => slot.kind === 'claude')
    expect(slots.map((slot) => slot.nearest)).toEqual(marked)
  })

  it('gives a tie to the earlier Clod', () => {
    const clods = [clod('clod-0'), clod('clod-1')]
    expect(taken('tv', { clods }).map((slot) => slot.nearest)).toEqual([true, false])
  })
})

describe('deriveClaudePanel level and slots', () => {
  it('numbers the tiers from 1', () => {
    const clods = TIER_ORDER.map((tier, i) => clod(`clod-${i}`, { kind: 'working' }, tier))
    expect(taken('tv', { clods }).map((slot) => slot.level)).toEqual([1, 2, 3, 4, 5, 6])
  })

  it('fills the first slot and leaves the rest empty', () => {
    const slots = panel(makeState('tv', {}))
    expect(slots.map((slot) => slot.kind)).toEqual([
      'claude',
      'empty',
      'empty',
      'empty',
      'empty',
      'empty',
    ])
  })

  it('tells an empty slot with a desk waiting from one without', () => {
    const state = makeState('tv', {})
    const open = panel(state).flatMap((slot) => (slot.kind === 'empty' ? [slot.hasDesk] : []))
    const waiting = state.office.desks.length - state.clods.length
    expect(open).toEqual([0, 1, 2, 3, 4].map((index) => index < waiting))
  })

  it('shows a desk without a Clod as a waiting slot', () => {
    const slots = panel(makeState('tv', { clods: [] }))
    expect(slots[0]).toEqual({ kind: 'empty', hasDesk: true })
    expect(slots.at(-1)).toEqual({ kind: 'empty', hasDesk: false })
  })

  it('fills every slot with six Clods, in order', () => {
    const clods = Array.from({ length: CLAUDE_SLOTS }, (_, i) => clod(`clod-${i}`))
    expect(taken('tv', { clods }).map((slot) => slot.id)).toEqual(clods.map((c) => c.id))
  })

  it('fills another slot after a Clod is added', () => {
    const state = makeState('tv', {}).addClod(clod('clod-10'))
    const slots = panel(state)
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
