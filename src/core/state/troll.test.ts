import { describe, expect, it } from 'vitest'
import { Troll, type TrollData } from './troll'

const data: TrollData = {
  id: 'enemy-1',
  variant: 'eta-guy', level: 1,
  position: { x: 50, y: 60 },
  radius: 10,
  health: 3,
  maxHealth: 3,
  secondsUntilAttack: 0,
  push: { kind: 'none' },
  activity: { kind: 'walking', target: { x: 80, y: 60 }, clodId: 'clod-1' },
}

function trollWith(overrides: Partial<TrollData>): Troll {
  return new Troll({ ...data, ...overrides })
}

describe('Troll', () => {
  it('keeps the data it is built from', () => {
    const troll = new Troll(data)
    expect(troll).toMatchObject(data)
  })

  describe('healthFraction', () => {
    it('is health over max', () => {
      expect(new Troll(data).healthFraction).toBe(1)
      expect(trollWith({ health: 1 }).healthFraction).toBeCloseTo(1 / 3)
    })

    it('is clamped to 0 and 1', () => {
      expect(trollWith({ health: -1 }).healthFraction).toBe(0)
      expect(trollWith({ health: 5 }).healthFraction).toBe(1)
    })

    it('is 0 when max health is 0', () => {
      expect(trollWith({ maxHealth: 0 }).healthFraction).toBe(0)
    })
  })

  describe('damaged', () => {
    it('returns a troll with health lowered by the damage', () => {
      const hurt = new Troll(data).damaged(2)
      expect(hurt.health).toBe(1)
      expect(hurt.maxHealth).toBe(3)
      expect(hurt.activity).toEqual(data.activity)
    })

    it('can go to zero or below', () => {
      expect(new Troll(data).damaged(3).health).toBe(0)
      expect(new Troll(data).damaged(4).health).toBe(-1)
    })

    it('leaves the original troll unchanged', () => {
      const troll = new Troll(data)
      troll.damaged(2)
      expect(troll.health).toBe(3)
    })
  })

  describe('isDefeated', () => {
    it('is false above zero health and true at zero or below', () => {
      expect(trollWith({ health: 0.5 }).isDefeated).toBe(false)
      expect(trollWith({ health: 0 }).isDefeated).toBe(true)
      expect(trollWith({ health: -2 }).isDefeated).toBe(true)
    })
  })

  describe('clodId', () => {
    it('is the Clod of a walking troll', () => {
      expect(new Troll(data).clodId).toBe('clod-1')
    })

    it('is the Clod of a spamming troll', () => {
      expect(new Troll(data).startSpamming('clod-2').clodId).toBe('clod-2')
    })
  })

  describe('movedTo', () => {
    it('returns a troll at the new position with everything else kept', () => {
      const moved = new Troll(data).movedTo({ x: 10, y: 20 })
      expect(moved.position).toEqual({ x: 10, y: 20 })
      expect(moved).toMatchObject({ ...data, position: { x: 10, y: 20 } })
    })

    it('leaves the original troll unchanged', () => {
      const troll = new Troll(data)
      troll.movedTo({ x: 10, y: 20 })
      expect(troll.position).toEqual({ x: 50, y: 60 })
    })
  })

  describe('walkTo', () => {
    it('walks to the target on the way to the given Clod', () => {
      const walking = trollWith({ activity: { kind: 'spamming', clodId: 'clod-1', secondsUntilHit: 0 } })
        .walkTo({ x: 90, y: 70 }, 'clod-2')
      expect(walking.activity).toEqual({ kind: 'walking', target: { x: 90, y: 70 }, clodId: 'clod-2' })
      expect(walking.position).toEqual(data.position)
    })
  })

  describe('startSpamming', () => {
    it('spams the given Clod and keeps the position', () => {
      const spamming = new Troll(data).startSpamming('clod-1')
      expect(spamming.activity).toEqual({ kind: 'spamming', clodId: 'clod-1', secondsUntilHit: 0 })
      expect(spamming.position).toEqual(data.position)
    })
  })
})
