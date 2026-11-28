import { describe, expect, it } from 'vitest'
import { DmcaAgent, type DmcaAgentData } from './dmca-agent'
import { Enemy } from './enemy'

const data: DmcaAgentData = {
  id: 'enemy-1',
  position: { x: 50, y: 60 },
  radius: 10,
  level: 2,
  health: 3,
  maxHealth: 3,
  secondsUntilAttack: 0,
  push: { kind: 'none' },
  activity: { kind: 'walking-to-tv', target: { x: 300, y: 40 } },
  stealTick: { seconds: 0.5, share: 0.02 },
}

describe('DmcaAgent', () => {
  it('keeps the data it is built from', () => {
    expect(new DmcaAgent(data)).toMatchObject(data)
  })

  it('keeps its level through damage, movement, the TV and its steal tick', () => {
    const agent = new DmcaAgent(data)
    expect(agent.damaged(1)).toMatchObject({ level: 2 })
    expect(agent.movedTo({ x: 10, y: 10 })).toMatchObject({ level: 2 })
    expect(agent.walkToTv({ x: 280, y: 40 })).toMatchObject({ level: 2 })
    expect(agent.standAtTv()).toMatchObject({ level: 2 })
    expect(agent.withStealTick({ seconds: 0, share: 0 })).toMatchObject({ level: 2 })
  })

  it('is an Enemy of kind dmca-agent', () => {
    const agent = new DmcaAgent(data)
    expect(agent).toBeInstanceOf(Enemy)
    expect(agent.kind).toBe('dmca-agent')
  })

  it('keeps its subclass and steal tick through damage and movement', () => {
    const agent = new DmcaAgent(data)
    const hurt = agent.damaged(1)
    expect(hurt).toBeInstanceOf(DmcaAgent)
    expect(hurt.health).toBe(2)
    expect(hurt).toMatchObject({ stealTick: data.stealTick })

    const moved = agent.movedTo({ x: 10, y: 10 })
    expect(moved).toBeInstanceOf(DmcaAgent)
    expect(moved.position).toEqual({ x: 10, y: 10 })
    expect(moved).toMatchObject({ stealTick: data.stealTick })
  })

  it('keeps its subclass and steal tick when it walks to or stands at the TV', () => {
    const agent = new DmcaAgent(data)
    const walking = agent.walkToTv({ x: 280, y: 40 })
    expect(walking).toBeInstanceOf(DmcaAgent)
    expect(walking.activity).toEqual({ kind: 'walking-to-tv', target: { x: 280, y: 40 } })
    expect(walking).toMatchObject({ stealTick: data.stealTick })

    const standing = walking.standAtTv()
    expect(standing).toBeInstanceOf(DmcaAgent)
    expect(standing.activity).toEqual({ kind: 'at-tv' })
    expect(standing).toMatchObject({ stealTick: data.stealTick })
  })

  it('sets a new steal tick and keeps the other fields', () => {
    const next = new DmcaAgent(data).withStealTick({ seconds: 0, share: 0 })
    expect(next).toBeInstanceOf(DmcaAgent)
    expect(next.stealTick).toEqual({ seconds: 0, share: 0 })
    expect(next.activity).toEqual(data.activity)
    expect(next.id).toBe(data.id)
  })

  it('has no Clod while at the TV or walking to it', () => {
    expect(new DmcaAgent(data).clodId).toBeNull()
    expect(new DmcaAgent(data).walkToTv({ x: 1, y: 1 }).clodId).toBeNull()
    expect(new DmcaAgent(data).standAtTv().clodId).toBeNull()
  })
})
