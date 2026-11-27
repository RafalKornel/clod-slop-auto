import { describe, expect, it } from 'vitest'
import { Clod, type ClodActivity, type ClodData } from './clod'

const data: ClodData = {
  progressTick: { seconds: 0, share: 0 },
  id: 'clod-1',
  deskId: 'desk-1',
  tier: 'free',
  motivation: 0.5,
  activity: { kind: 'working' },
  frenzy: { kind: 'calm' },
}

const seat = { x: 50, y: 60 }

function clodWith(overrides: Partial<ClodData>): Clod {
  return new Clod({ ...data, ...overrides })
}

function clodDoing(activity: ClodActivity): Clod {
  return clodWith({ activity })
}

describe('Clod', () => {
  it('keeps the data it is built from', () => {
    const clod = new Clod(data)
    expect(clod).toMatchObject(data)
  })

  it('sets its progress tick, and other changes keep it', () => {
    const ticking = clodWith({}).withProgressTick({ seconds: 0.25, share: 0.01 })
    expect(ticking.progressTick).toEqual({ seconds: 0.25, share: 0.01 })
    expect(ticking.withMotivation(0.3).progressTick).toEqual({ seconds: 0.25, share: 0.01 })
  })

  describe('isWorking', () => {
    it('is true only for a working Clod', () => {
      expect(clodDoing({ kind: 'working' }).isWorking).toBe(true)
      expect(clodDoing({ kind: 'rate-limited', remainingSeconds: 1, position: null }).isWorking).toBe(false)
    })
  })

  describe('isRateLimited', () => {
    it('is true only for a rate-limited Clod', () => {
      expect(clodDoing({ kind: 'rate-limited', remainingSeconds: 1, position: null }).isRateLimited).toBe(true)
      expect(clodDoing({ kind: 'working' }).isRateLimited).toBe(false)
    })
  })

  describe('isOffSeat', () => {
    it('is true while fleeing or walking back', () => {
      const position = { x: 120, y: 30 }
      expect(clodDoing({ kind: 'fleeing', position, heading: 0, secondsUntilTurn: 1 }).isOffSeat).toBe(true)
      expect(clodDoing({ kind: 'returning', position }).isOffSeat).toBe(true)
    })

    it('is false at work or rate-limited', () => {
      expect(clodDoing({ kind: 'working' }).isOffSeat).toBe(false)
      expect(clodDoing({ kind: 'rate-limited', remainingSeconds: 1, position: null }).isOffSeat).toBe(false)
    })
  })

  describe('positionAt', () => {
    it('is the seat for a working Clod', () => {
      expect(clodDoing({ kind: 'working' }).positionAt(seat)).toEqual(seat)
    })

    it('is the seat for a rate-limited Clod', () => {
      expect(clodDoing({ kind: 'rate-limited', remainingSeconds: 1, position: null }).positionAt(seat)).toEqual(seat)
    })

    it('is the Clod\'s own position while walking back to its seat', () => {
      const position = { x: 90, y: 70 }
      expect(clodDoing({ kind: 'returning', position }).positionAt(seat)).toEqual(position)
    })

    it('is the Clod\'s own position while fleeing', () => {
      const position = { x: 120, y: 30 }
      const activity = { kind: 'fleeing' as const, position, heading: 0, secondsUntilTurn: 1 }
      expect(clodDoing(activity).positionAt(seat)).toEqual(position)
    })
  })

  describe('withMotivation', () => {
    it('returns a Clod with the new motivation and leaves the original alone', () => {
      const clod = new Clod(data)
      const changed = clod.withMotivation(0.8)
      expect(changed.motivation).toBe(0.8)
      expect(changed.activity).toEqual(data.activity)
      expect(clod.motivation).toBe(0.5)
    })
  })

  describe('upgradedTo', () => {
    it('returns a Clod on the new tier and leaves the original alone', () => {
      const clod = new Clod(data)
      const upgraded = clod.upgradedTo('pro')
      expect(upgraded.tier).toBe('pro')
      expect(upgraded.motivation).toBe(0.5)
      expect(clod.tier).toBe('free')
    })
  })

  describe('backToWork', () => {
    it('sets a Clod working again and keeps its motivation', () => {
      const resting = clodDoing({ kind: 'rate-limited', remainingSeconds: 1, position: null })
      const working = resting.backToWork()
      expect(working.activity).toEqual({ kind: 'working' })
      expect(working.motivation).toBe(0.5)
    })
  })

  describe('rateLimitedFor', () => {
    it('rate-limits the Clod for the given seconds', () => {
      const limited = new Clod(data).rateLimitedFor(3)
      expect(limited.activity).toEqual({ kind: 'rate-limited', remainingSeconds: 3, position: null })
      expect(limited.motivation).toBe(0.5)
    })

    it('freezes a walking-back Clod where it is', () => {
      const position = { x: 90, y: 70 }
      const frozen = clodDoing({ kind: 'returning', position }).rateLimitedFor(3)
      expect(frozen.activity).toEqual({ kind: 'rate-limited', remainingSeconds: 3, position })
      expect(frozen.positionAt(seat)).toEqual(position)
      expect(frozen.isOffSeat).toBe(true)
    })

    it('keeps the frozen position while the cooldown counts down', () => {
      const position = { x: 90, y: 70 }
      const frozen = clodDoing({ kind: 'rate-limited', remainingSeconds: 3, position }).rateLimitedFor(2)
      expect(frozen.activity).toEqual({ kind: 'rate-limited', remainingSeconds: 2, position })
    })
  })

  describe('endRateLimit', () => {
    it('sends a Clod that froze at its seat back to work', () => {
      const clod = clodDoing({ kind: 'rate-limited', remainingSeconds: 0, position: null })
      expect(clod.endRateLimit().activity).toEqual({ kind: 'working' })
    })

    it('walks a Clod that froze off its seat back to the seat', () => {
      const position = { x: 90, y: 70 }
      const clod = clodDoing({ kind: 'rate-limited', remainingSeconds: 0, position })
      expect(clod.endRateLimit().activity).toEqual({ kind: 'returning', position })
    })
  })

  describe('startFleeing', () => {
    it('makes a Clod flee from the seat with no heading and a turn due at once', () => {
      const fleeing = new Clod(data).startFleeing(seat)
      expect(fleeing.activity).toEqual({
        kind: 'fleeing',
        position: seat,
        heading: 0,
        secondsUntilTurn: 0,
      })
      expect(fleeing.positionAt({ x: 0, y: 0 })).toEqual(seat)
    })
  })

  describe('startWalkingBack', () => {
    it('makes a fleeing Clod walk back from where it is', () => {
      const position = { x: 100, y: 70 }
      const fleeing = clodDoing({ kind: 'fleeing', position, heading: 1, secondsUntilTurn: 2 })
      expect(fleeing.startWalkingBack().activity).toEqual({ kind: 'returning', position })
    })

    it('leaves a Clod that is not fleeing unchanged', () => {
      const returning = clodDoing({ kind: 'returning', position: { x: 90, y: 70 } })
      expect(returning.startWalkingBack()).toBe(returning)
    })
  })

  describe('fleeTo', () => {
    it('moves a fleeing Clod with the new position, heading and turn timer', () => {
      const fleeing = clodDoing({ kind: 'fleeing', position: seat, heading: 0, secondsUntilTurn: 1 })
      const moved = fleeing.fleeTo({ x: 60, y: 60 }, 3, 0.5)
      expect(moved.activity).toEqual({
        kind: 'fleeing',
        position: { x: 60, y: 60 },
        heading: 3,
        secondsUntilTurn: 0.5,
      })
    })

    it('leaves a Clod that is not fleeing unchanged', () => {
      const working = new Clod(data)
      expect(working.fleeTo({ x: 60, y: 60 }, 3, 0.5)).toBe(working)
    })
  })

  describe('walkBackTo', () => {
    it('moves a returning Clod to the new position', () => {
      const returning = clodDoing({ kind: 'returning', position: { x: 90, y: 70 } })
      expect(returning.walkBackTo(seat).activity).toEqual({ kind: 'returning', position: seat })
    })

    it('leaves a Clod that is not returning unchanged', () => {
      const fleeing = clodDoing({ kind: 'fleeing', position: seat, heading: 0, secondsUntilTurn: 1 })
      expect(fleeing.walkBackTo({ x: 60, y: 60 })).toBe(fleeing)
    })
  })

  it('leaves the original Clod unchanged by every change', () => {
    const clod = new Clod(data)
    clod.backToWork()
    clod.startFleeing(seat)
    expect(clod.activity).toEqual({ kind: 'working' })
  })

  describe('frenzy', () => {
    const frenzied = () => new Clod(data).startFrenzy(6)

    it('starts for a calm Clod and keeps its activity', () => {
      expect(frenzied().frenzy).toEqual({ kind: 'frenzied', remainingSeconds: 6 })
      expect(frenzied().isFrenzied).toBe(true)
      expect(frenzied().activity).toEqual(data.activity)
    })

    it('does not restart a frenzy or interrupt a cooldown', () => {
      const running = frenzied()
      expect(running.startFrenzy(9)).toBe(running)
      const cooling = running.endFrenzy(4)
      expect(cooling.startFrenzy(9)).toBe(cooling)
    })

    it('ends into a cooldown, only from a frenzy', () => {
      const cooling = frenzied().endFrenzy(4)
      expect(cooling.frenzy).toEqual({ kind: 'cooling-down', remainingSeconds: 4 })
      expect(cooling.isFrenzied).toBe(false)
      expect(cooling.endFrenzy(9)).toBe(cooling)
      const calm = new Clod(data)
      expect(calm.endFrenzy(4)).toBe(calm)
    })

    it('counts down the frenzy, then the cooldown, then is calm', () => {
      const running = frenzied().advanceFrenzy(2, 4)
      expect(running.frenzy).toEqual({ kind: 'frenzied', remainingSeconds: 4 })
      const cooling = running.advanceFrenzy(4, 4)
      expect(cooling.frenzy).toEqual({ kind: 'cooling-down', remainingSeconds: 4 })
      const later = cooling.advanceFrenzy(1, 4)
      expect(later.frenzy).toEqual({ kind: 'cooling-down', remainingSeconds: 3 })
      expect(later.advanceFrenzy(3, 4).frenzy).toEqual({ kind: 'calm' })
    })

    it('leaves a calm Clod unchanged', () => {
      const calm = new Clod(data)
      expect(calm.advanceFrenzy(1, 4)).toBe(calm)
    })

    it('is kept by other changes', () => {
      expect(frenzied().withMotivation(0.1).startFleeing(seat).frenzy).toEqual({
        kind: 'frenzied',
        remainingSeconds: 6,
      })
    })
  })
})
