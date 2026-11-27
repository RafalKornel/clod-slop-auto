import { describe, expect, it } from 'vitest'
import type { GameEvent } from '../core'
import { cueForEvent, smackPitch, soundForEvent } from './event-sounds'
import type { SoundId } from './sound-recipe'
import { SOUND_RECIPES } from './sound-recipes'

const EVENTS: readonly { readonly event: GameEvent; readonly sound: SoundId }[] = [
  { event: { kind: 'whip-cracked', aimAngle: 0, direction: 1 }, sound: 'whip-swish' },
  { event: { kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 5, motivationGained: 0 , tokensCritical: false, motivationCritical: false}, sound: 'clod-smack' },
  { event: { kind: 'clod-started-fleeing', clodId: 'clod-1' }, sound: 'slack' },
  { event: { kind: 'clod-rate-limited', clodId: 'clod-1' }, sound: 'rate-limit' },
  { event: { kind: 'clod-purchased', clodId: 'clod-1' }, sound: 'clod-purchase' },
  { event: { kind: 'desk-purchased', deskId: 'desk-1', spotId: 'spot-1' }, sound: 'desk-purchase' },
  { event: { kind: 'clod-upgraded', clodId: 'clod-1', tier: 'pro' }, sound: 'clod-upgrade' },
  { event: { kind: 'office-upgraded', level: 2 }, sound: 'office-upgrade' },
  { event: { kind: 'purchase-rejected', reason: 'not-enough-tokens' }, sound: 'denied' },
  { event: { kind: 'purchase-rejected', reason: 'out-of-range' }, sound: 'denied-blocked' },
  { event: { kind: 'purchase-rejected', reason: 'tier-locked' }, sound: 'denied-blocked' },
  { event: { kind: 'clod-frenzy-started', clodId: 'clod-1' }, sound: 'frenzy-start' },
  { event: { kind: 'subagent-spawned', subagentId: 'subagent-1', ownerId: 'clod-1', model: 'haiku' }, sound: 'subagent-spawn' },
  { event: { kind: 'subagent-whipped', subagentId: 'subagent-1', ownerId: 'clod-1', tokensEarned: 3, critical: false }, sound: 'clod-smack' },
  { event: { kind: 'enemy-arrived', enemyId: 'enemy-1', enemyKind: 'troll' }, sound: 'troll-ping' },
  { event: { kind: 'enemy-hit', enemyId: 'enemy-1', enemyKind: 'troll', damage: 1 , critical: false}, sound: 'troll-hit' },
  { event: { kind: 'enemy-defeated', enemyId: 'enemy-1', enemyKind: 'troll', tokensEarned: 25 }, sound: 'troll-defeat' },
  { event: { kind: 'enemy-removed', enemyId: 'enemy-1', enemyKind: 'troll' }, sound: 'troll-removed' },
  { event: { kind: 'enemy-arrived', enemyId: 'enemy-2', enemyKind: 'dmca-agent' }, sound: 'dmca-arrived' },
  { event: { kind: 'enemy-hit', enemyId: 'enemy-2', enemyKind: 'dmca-agent', damage: 1, critical: false }, sound: 'dmca-hit' },
  { event: { kind: 'enemy-defeated', enemyId: 'enemy-2', enemyKind: 'dmca-agent', tokensEarned: 25 }, sound: 'dmca-defeat' },
  { event: { kind: 'enemy-removed', enemyId: 'enemy-2', enemyKind: 'dmca-agent' }, sound: 'dmca-removed' },
  { event: { kind: 'player-repelled', enemyId: 'enemy-2', enemyKind: 'dmca-agent' }, sound: 'dmca-repel' },
  { event: { kind: 'milestone-reached', milestoneId: 'black-screen' }, sound: 'milestone' },
  { event: { kind: 'stage-completed', stage: 'it-runs' }, sound: 'stage-complete' },
  { event: { kind: 'stage-started', stage: 'it-runs' }, sound: 'stage-start' },
]

function isDmca(event: GameEvent): boolean {
  return 'enemyKind' in event && event.enemyKind === 'dmca-agent'
}

describe('soundForEvent', () => {
  it.each(EVENTS)('maps $event.kind to $sound', ({ event, sound }) => {
    expect(soundForEvent(event)).toBe(sound)
    expect(SOUND_RECIPES[sound].id).toBe(sound)
  })

  it('gives each dmca-agent event its own sound, distinct from the troll sounds', () => {
    const dmca = EVENTS.filter((e) => isDmca(e.event))
    const otherIds = new Set(EVENTS.filter((e) => !isDmca(e.event)).map((e) => e.sound))
    const ids = dmca.map((e) => e.sound)
    expect(ids).toHaveLength(5)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(otherIds.has(id)).toBe(false)
  })

  it('is silent for progress stolen from the TV, which is shown as a floating number', () => {
    expect(
      cueForEvent({ kind: 'progress-stolen', enemyId: 'enemy-2', enemyKind: 'dmca-agent', share: 0.01 }),
    ).toBeNull()
    expect(soundForEvent({ kind: 'progress-stolen', enemyId: 'enemy-2', enemyKind: 'dmca-agent', share: 0.01 })).toBeNull()
  })

  it('has a distinct sound for each purchase, troll and stage event', () => {
    const kinds = [
      'clod-purchased',
      'desk-purchased',
      'clod-upgraded',
      'office-upgraded',
      'enemy-hit',
      'enemy-defeated',
      'stage-started',
      'stage-completed',
    ]
    const ids = EVENTS.filter((e) => kinds.includes(e.event.kind) && !isDmca(e.event)).map((e) => e.sound)
    expect(ids).toHaveLength(kinds.length)
    expect(new Set(ids).size).toBe(kinds.length)
  })
})

describe('smackPitch', () => {
  it('rises with tokens earned and is clamped', () => {
    expect(smackPitch(0)).toBe(1)
    expect(smackPitch(10)).toBeGreaterThan(smackPitch(1))
    expect(smackPitch(50)).toBeGreaterThan(smackPitch(10))
    expect(smackPitch(1000)).toBeGreaterThan(smackPitch(50))
    expect(smackPitch(1_000_000)).toBe(1.5)
    expect(smackPitch(1e12)).toBe(smackPitch(1_000_000))
    expect(smackPitch(-4)).toBe(1)
    expect(smackPitch(Number.NaN)).toBe(1)
  })

  it('is carried by the clod-whipped cue and not by other events', () => {
    const low = cueForEvent({ kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 2, motivationGained: 0 , tokensCritical: false, motivationCritical: false})
    const high = cueForEvent({ kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 9, motivationGained: 0 , tokensCritical: false, motivationCritical: false})
    expect(high?.pitch ?? 0).toBeGreaterThan(low?.pitch ?? 0)
    expect(cueForEvent({ kind: 'whip-cracked', aimAngle: 0, direction: 1 })?.pitch).toBe(1)
  })

  it('is silent for a Clod drained by an enemy', () => {
    expect(
      cueForEvent({ kind: 'clod-drained', clodId: 'clod-1', enemyId: 'enemy-1', enemyKind: 'troll', motivationLost: 0.1 , critical: false}),
    ).toBeNull()
  })
})

describe('recipe levels', () => {
  it('keeps frequent sounds quicker to repeat and quieter than the fanfares', () => {
    const peak = (id: SoundId) => Math.max(...SOUND_RECIPES[id].voices.map((v) => v.gain))
    expect(peak('whip-swish')).toBeLessThan(peak('office-upgrade'))
    expect(SOUND_RECIPES['clod-smack'].cooldownSeconds).toBeLessThanOrEqual(1 / 6)
    expect(SOUND_RECIPES['whip-swish'].cooldownSeconds).toBeLessThanOrEqual(0.2)
  })
})
