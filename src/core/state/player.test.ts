import { describe, expect, it } from 'vitest'
import { Player, type PlayerData } from './player'

const data: PlayerData = {
  position: { x: 100, y: 140 },
  radius: 10,
  facing: 'up',
  motion: 'still',
  whip: { kind: 'ready' },
  whipLevel: 0,
  repel: { kind: 'none' },
  speedBoost: { kind: 'none' },
  repelCooldownSeconds: 0,
}

const swingingWhip = {
  kind: 'swinging' as const,
  aimAngle: 0,
  startAngle: -0.8,
  arcWidth: 1.6,
  direction: 1 as const,
  range: 56,
  progress: 0.25,
  hitIds: [],
  charge: { kind: 'none' as const },
}

function playerWith(overrides: Partial<PlayerData>): Player {
  return new Player({ ...data, ...overrides })
}

describe('Player', () => {
  it('keeps the data it is built from', () => {
    const player = new Player(data)
    expect(player).toMatchObject(data)
  })

  describe('movedTo', () => {
    it('moves to the position with the facing and motion given', () => {
      const moved = playerWith({}).movedTo({ x: 120, y: 90 }, 'left', 'walking')
      expect(moved).toMatchObject({ position: { x: 120, y: 90 }, facing: 'left', motion: 'walking' })
    })

    it('keeps the radius, whip and whip level', () => {
      const player = playerWith({ radius: 12, whip: swingingWhip, whipLevel: 2 })
      const moved = player.movedTo({ x: 1, y: 2 }, 'down', 'still')
      expect(moved).toMatchObject({ radius: 12, whip: swingingWhip, whipLevel: 2 })
    })

    it('leaves the original player unchanged', () => {
      const player = playerWith({})
      player.movedTo({ x: 120, y: 90 }, 'left', 'walking')
      expect(player.position).toEqual({ x: 100, y: 140 })
      expect(player.facing).toBe('up')
      expect(player.motion).toBe('still')
    })
  })

  describe('startSwing', () => {
    const swing = { aimAngle: 1, startAngle: 0.2, arcWidth: 1.6, direction: 1 as const, range: 56 }

    it('starts a swing at progress 0 with the given aim, arc and range', () => {
      const started = playerWith({}).startSwing(swing)
      expect(started.whip).toEqual({ kind: 'swinging', ...swing, progress: 0, hitIds: [], charge: { kind: 'none' } })
    })

    it('cancels a swing in progress and starts the new one at once', () => {
      const started = playerWith({ whip: swingingWhip }).startSwing(swing)
      expect(started.whip).toEqual({ kind: 'swinging', ...swing, progress: 0, hitIds: [], charge: { kind: 'none' } })
    })

    it('leaves position, facing and whip level alone', () => {
      const player = playerWith({ facing: 'right', whipLevel: 3 })
      const started = player.startSwing(swing)
      expect(started).toMatchObject({ position: data.position, facing: 'right', whipLevel: 3 })
    })
  })

  describe('advanceSwing', () => {
    it('moves a swing on to the given progress', () => {
      const advanced = playerWith({ whip: swingingWhip }).advanceSwing(0.5)
      expect(advanced.whip).toEqual({ ...swingingWhip, progress: 0.5 })
    })

    it('ends the swing and the whip is ready again at progress 1', () => {
      const advanced = playerWith({ whip: swingingWhip }).advanceSwing(1)
      expect(advanced.whip).toEqual({ kind: 'ready' })
    })

    it('ends the swing when progress goes past 1', () => {
      const advanced = playerWith({ whip: swingingWhip }).advanceSwing(1.2)
      expect(advanced.whip).toEqual({ kind: 'ready' })
    })

    it('leaves a ready whip unchanged', () => {
      const player = playerWith({})
      expect(player.advanceSwing(0.5)).toBe(player)
    })
  })

  describe('withSpinChargeQueued', () => {
    const spinningWhip = {
      kind: 'spinning' as const,
      power: 'charged' as const,
      startAngle: 0,
      turns: 1,
      range: 60,
      seconds: 0.5,
      progress: 0.2,
      chargeQueued: false,
    }

    it('sets the flag on a spin and keeps the rest', () => {
      const queued = playerWith({ whip: spinningWhip }).withSpinChargeQueued(true)
      expect(queued.whip).toEqual({ ...spinningWhip, chargeQueued: true })
      expect(queued.withSpinChargeQueued(false).whip).toEqual(spinningWhip)
    })

    it('keeps the flag while the spin advances, and the whip is ready when it ends', () => {
      const queued = playerWith({ whip: spinningWhip }).withSpinChargeQueued(true)
      expect(queued.advanceSpin(0.5).whip).toEqual({ ...spinningWhip, chargeQueued: true, progress: 0.5 })
      expect(queued.advanceSpin(1).whip).toEqual({ kind: 'ready' })
    })

    it('leaves a player without a spin unchanged', () => {
      const player = playerWith({})
      expect(player.withSpinChargeQueued(true)).toBe(player)
    })
  })

  describe('whipUpgradedTo', () => {
    it('sets the whip level and nothing else', () => {
      const upgraded = playerWith({ whip: swingingWhip }).whipUpgradedTo(2)
      expect(upgraded).toMatchObject({ whipLevel: 2, whip: swingingWhip, position: data.position })
    })
  })
  it('withRepel sets the push and keeps everything else', () => {
    const player = playerWith({ whipLevel: 2 })
    const repelled = player.withRepel({ kind: 'pushed', from: { x: 1, y: 2 }, distance: 40 })
    expect(repelled.repel).toEqual({ kind: 'pushed', from: { x: 1, y: 2 }, distance: 40 })
    expect(repelled).toMatchObject({ position: data.position, whipLevel: 2 })
    expect(repelled.withRepel({ kind: 'none' }).repel).toEqual({ kind: 'none' })
  })

  describe('speed boost', () => {
    const boosted = {
      kind: 'boosted' as const,
      stacks: 2,
      multiplier: 1.3,
      secondsLeft: 0.5,
    }

    it('walks at normal speed with no boost', () => {
      expect(playerWith({}).speedMultiplier).toBe(1)
    })

    it('walks at the boost multiplier while boosted', () => {
      expect(playerWith({ speedBoost: boosted }).speedMultiplier).toBe(1.3)
    })

    it('sets the boost and keeps everything else', () => {
      const player = playerWith({ radius: 12, whipLevel: 2 })
      const withBoost = player.withSpeedBoost(boosted)
      expect(withBoost).toMatchObject({ radius: 12, whipLevel: 2, speedBoost: boosted })
      expect(withBoost.speedMultiplier).toBe(1.3)
    })

    it('clears the boost with a none boost', () => {
      const cleared = playerWith({ speedBoost: boosted }).withSpeedBoost({ kind: 'none' })
      expect(cleared.speedBoost).toEqual({ kind: 'none' })
      expect(cleared.speedMultiplier).toBe(1)
    })

    it('keeps the boost through movement, swings and pushes', () => {
      const player = playerWith({ speedBoost: boosted })
      expect(player.movedTo({ x: 1, y: 2 }, 'down', 'walking').speedBoost).toEqual(boosted)
      expect(player.startSwing({ aimAngle: 0, startAngle: 0, arcWidth: 1, direction: 1 as const, range: 56 }).speedBoost).toEqual(boosted)
      expect(player.withRepel({ kind: 'none' }).speedBoost).toEqual(boosted)
    })
  })
})
