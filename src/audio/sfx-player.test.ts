import { describe, expect, it } from 'vitest'
import type { GameEvent } from '../core'
import { soundForEvent } from './event-sounds'
import { createSfxPlayer } from './sfx-player'
import type { SoundId, SoundRecipe } from './sound-recipe'
import { SOUND_RECIPES } from './sound-recipes'
import type { SoundOutput } from './sound-output'

function setup(overrides: { volume?: number; muted?: boolean } = {}) {
  const played: { id: SoundId; volume: number }[] = []
  let unlocks = 0
  let time = 0
  const output: SoundOutput = {
    play: (recipe: SoundRecipe, volume: number) => {
      played.push({ id: recipe.id, volume })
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

const whip: GameEvent = { kind: 'whip-cracked', target: { x: 0, y: 0 } }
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
      expect(SOUND_RECIPES[id].id).toBe(id)
    }
    expect(soundForEvent(whip)).toBe('whip-crack')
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
  it('plays a sound per event, in order', () => {
    const { player, played } = setup()
    player.handleEvents([whip, denied])
    expect(played.map((p) => p.id)).toEqual(['whip-crack', 'denied'])
  })

  it('throttles a sound inside its cooldown, then allows it again', () => {
    const { player, played, advance } = setup()
    player.handleEvents([whip, whip])
    expect(played).toHaveLength(1)
    advance(SOUND_RECIPES['whip-crack'].cooldownSeconds)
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
})
