import { describe, expect, it } from 'vitest'
import type { GameEvent } from '../core'
import { smackPitch, soundForEvent } from './event-sounds'
import { createSfxPlayer } from './sfx-player'
import type { SoundId, SoundRecipe } from './sound-recipe'
import { SOUND_RECIPES } from './sound-recipes'
import type { SoundOutput } from './sound-output'

function setup(overrides: { volume?: number; muted?: boolean } = {}) {
  const played: { id: SoundId; volume: number; hz: number }[] = []
  let unlocks = 0
  let time = 0
  const output: SoundOutput = {
    play: (recipe: SoundRecipe, volume: number) => {
      played.push({ id: recipe.id, volume, hz: recipe.voices[0]?.startHz ?? 0 })
    },
    unlock: () => {
      unlocks += 1
    },
  }
  const player = createSfxPlayer({
    output,
    now: () => time,
    volume: overrides.volume ?? 1,
    muted: overrides.muted ?? false,
  })
  return {
    player,
    played,
    unlocks: () => unlocks,
    advance(seconds: number) {
      time += seconds
    },
  }
}

const whip: GameEvent = { kind: 'whip-cracked', aimAngle: 0, direction: 1 }
const milestone: GameEvent = {
  kind: 'milestone-reached',
  milestoneId: 'black-screen',
}
const denied: GameEvent = {
  kind: 'purchase-rejected',
  reason: 'not-enough-tokens',
}

describe('soundForEvent', () => {
  it('maps events to sounds that have recipes', () => {
    for (const event of [whip, milestone, denied]) {
      const id = soundForEvent(event)
      expect(id).not.toBeNull()
      if (id === null) continue
      expect(SOUND_RECIPES[id].id).toBe(id)
    }
    expect(soundForEvent(whip)).toBe('whip-swish')
    expect(soundForEvent(milestone)).toBe('milestone')
  })
})

describe('recipes', () => {
  it('are well formed', () => {
    for (const recipe of Object.values(SOUND_RECIPES)) {
      expect(recipe.voices.length).toBeGreaterThan(0)
      for (const v of recipe.voices) {
        expect(v.startHz).toBeGreaterThan(0)
        expect(v.endHz).toBeGreaterThan(0)
        expect(v.durationSeconds).toBeGreaterThan(0)
        expect(v.offsetSeconds).toBeGreaterThanOrEqual(0)
        expect(v.gain).toBeGreaterThan(0)
        expect(v.gain).toBeLessThanOrEqual(1)
      }
    }
  })
})

describe('createSfxPlayer', () => {
  it('plays one sound each for many subagent events in a step, keeping the Clod hit pitch', () => {
    const clodHit: GameEvent = { kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 5, motivationGained: 0, tokensCritical: false, motivationCritical: false }
    const swarm = Array.from({ length: 50 }, (_, index): GameEvent[] => [
      { kind: 'subagent-spawned', subagentId: `subagent-${index}`, ownerId: 'clod-1', model: 'haiku' },
      { kind: 'subagent-whipped', subagentId: `subagent-${index}`, ownerId: 'clod-1', tokensEarned: 10, critical: false },
    ]).flat()
    const { player, played } = setup()
    player.handleEvents([clodHit, ...swarm])
    expect(played.map((p) => p.id)).toEqual(['clod-smack', 'subagent-spawn'])
    const smack = SOUND_RECIPES['clod-smack'].voices[0]?.startHz ?? 0
    expect(played[0]?.hz).toBeCloseTo(smack * smackPitch(5))
  })

  it('plays a sound per event, in order', () => {
    const { player, played } = setup()
    player.handleEvents([whip, denied])
    expect(played.map((p) => p.id)).toEqual(['whip-swish', 'denied'])
  })

  it('throttles a sound inside its cooldown, then allows it again', () => {
    const { player, played, advance } = setup()
    player.handleEvents([whip, whip])
    expect(played).toHaveLength(1)
    advance(SOUND_RECIPES['whip-swish'].cooldownSeconds)
    player.handleEvents([whip])
    expect(played).toHaveLength(2)
  })

  it('does not throttle different sounds against each other', () => {
    const { player, played } = setup()
    player.handleEvents([whip, milestone])
    expect(played).toHaveLength(2)
  })

  it('plays nothing while muted and resumes after unmute', () => {
    const { player, played } = setup({ muted: true })
    player.handleEvents([whip])
    expect(played).toHaveLength(0)
    player.setMuted(false)
    player.handleEvents([whip])
    expect(played).toHaveLength(1)
  })

  it('does not start a cooldown for muted sounds', () => {
    const { player, played } = setup()
    player.setMuted(true)
    player.handleEvents([whip])
    player.setMuted(false)
    player.handleEvents([whip])
    expect(played).toHaveLength(1)
  })

  it('clamps volume and passes it to the output', () => {
    const { player, played } = setup({ volume: 5 })
    expect(player.volume()).toBe(1)
    player.setVolume(0.4)
    player.handleEvents([whip])
    expect(played[0]?.volume).toBe(0.4)
    player.setVolume(-1)
    expect(player.volume()).toBe(0)
  })

  it('is silent at zero volume', () => {
    const { player, played } = setup({ volume: 0 })
    player.handleEvents([whip])
    expect(played).toHaveLength(0)
  })

  it('forwards unlock to the output', () => {
    const { player, unlocks } = setup()
    player.unlock()
    expect(unlocks()).toBe(1)
  })

  it('allows smacking at least three times a second', () => {
    const { player, played, advance } = setup()
    const hit: GameEvent = { kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 4, motivationGained: 0 , tokensCritical: false, motivationCritical: false}
    for (let i = 0; i < 4; i += 1) {
      player.handleEvents([hit])
      advance(1 / 3)
    }
    expect(played).toHaveLength(4)
  })

  it('merges Clods hit by one sweep into one smack at the highest pitch', () => {
    const { player, played } = setup()
    const hit = (clodId: 'clod-1' | 'clod-2' | 'clod-3', tokensEarned: number): GameEvent => ({
      kind: 'clod-whipped',
      clodId,
      tokensEarned,
      motivationGained: 0, tokensCritical: false, motivationCritical: false,
    })
    player.handleEvents([whip, hit('clod-1', 2), hit('clod-2', 12), hit('clod-3', 6)])
    expect(played.map((p) => p.id)).toEqual(['whip-swish', 'clod-smack'])
    const base = SOUND_RECIPES['clod-smack'].voices[0]?.startHz ?? 0
    expect(played[1]?.hz).toBeCloseTo(base * smackPitch(12))
  })

  it('pitches the smack up when the hit paid more', () => {
    const { player, played, advance } = setup()
    player.handleEvents([{ kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 1, motivationGained: 0 , tokensCritical: false, motivationCritical: false}])
    advance(1)
    player.handleEvents([{ kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 18, motivationGained: 0 , tokensCritical: false, motivationCritical: false}])
    expect(played[1]?.hz).toBeGreaterThan(played[0]?.hz ?? Infinity)
  })

  it('applies the cooldown to merged smacks across calls', () => {
    const { player, played } = setup()
    const hit: GameEvent = { kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 4, motivationGained: 0 , tokensCritical: false, motivationCritical: false}
    player.handleEvents([hit])
    player.handleEvents([hit])
    expect(played).toHaveLength(1)
  })
})
