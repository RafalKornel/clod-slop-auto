import { describe, expect, it } from 'vitest'
import { Clod } from './clod'
import { Enemy, type EnemyData } from './enemy'
import { Troll } from './troll'

/**
 * A stand-in subclass with its own field. `kind` reuses 'troll' because it is
 * the only kind so far; the point is that the base class keeps subclass fields.
 */
class Gremlin extends Enemy {
  readonly kind = 'troll' as const
  readonly fed: boolean

  constructor(data: EnemyData & { fed: boolean }) {
    super(data)
    this.fed = data.fed
  }

  protected rebuild(data: EnemyData): Gremlin {
    return new Gremlin({ ...data, fed: this.fed })
  }
}

const data: EnemyData = {
  id: 'enemy-1',
  position: { x: 50, y: 60 },
  radius: 10,
  health: 3,
  maxHealth: 3,
  secondsUntilAttack: 0,
  activity: { kind: 'walking', target: { x: 80, y: 60 }, clodId: 'clod-1' },
}

describe('Enemy', () => {
  it('keeps the subclass own fields through a change', () => {
    const hurt = new Gremlin({ ...data, fed: true }).damaged(1)
    expect(hurt).toBeInstanceOf(Gremlin)
    expect(hurt instanceof Gremlin && hurt.fed).toBe(true)
    expect(hurt.health).toBe(2)
  })

  it('keeps the variant of a troll through a change', () => {
    const troll = new Troll({ ...data, variant: 'old-gpu-guy', level: 1 })
    const moved = troll.movedTo({ x: 1, y: 2 })
    expect(moved).toBeInstanceOf(Troll)
    expect(moved instanceof Troll && moved.variant).toBe('old-gpu-guy')
  })

  it('engages from the side the enemy comes from, at the spam distance', () => {
    const troll = new Troll({ ...data, position: { x: 100, y: 200 }, variant: 'eta-guy', level: 1 })
    expect(troll.engagePoint({ x: 100, y: 100 }, 20)).toEqual({ x: 100, y: 120 })
  })

  it('engages straight below the Clod when on top of it', () => {
    const troll = new Troll({ ...data, position: { x: 100, y: 100 }, variant: 'eta-guy', level: 1 })
    expect(troll.engagePoint({ x: 100, y: 100 }, 20)).toEqual({ x: 100, y: 120 })
  })

  it('hitClod lowers the Clod motivation by the loss, down to zero', () => {
    const clod = new Clod({
      progressTick: { seconds: 0, share: 0 },
      id: 'clod-1',
      deskId: 'desk-1',
      tier: 'free',
      motivation: 0.5,
      activity: { kind: 'working' },
      frenzy: { kind: 'calm' },
    })
    const troll = new Troll({ ...data, variant: 'eta-guy', level: 1 })
    expect(troll.hitClod(clod, 0.1).motivation).toBeCloseTo(0.4)
    expect(troll.hitClod(clod, 9).motivation).toBe(0)
    expect(troll.hitClod(clod, 0.1).activity).toEqual({ kind: 'working' })
  })

  it('has no Clod while roaming, and roams with its own heading and timer', () => {
    const roaming = new Troll({ ...data, variant: 'eta-guy', level: 1 }).startRoaming()
    expect(roaming.activity).toEqual({ kind: 'roaming', heading: 0, secondsUntilTurn: 0 })
    expect(roaming.clodId).toBeNull()
    const moved = roaming.roamedTo({ x: 60, y: 61 }, 1.5, 2)
    expect(moved.position).toEqual({ x: 60, y: 61 })
    expect(moved.activity).toEqual({ kind: 'roaming', heading: 1.5, secondsUntilTurn: 2 })
    expect(moved instanceof Troll).toBe(true)
  })

  it('ignores roamedTo unless the enemy is roaming', () => {
    const walking = new Troll({ ...data, variant: 'eta-guy', level: 1 })
    expect(walking.roamedTo({ x: 60, y: 61 }, 1, 1)).toBe(walking)
  })
})
