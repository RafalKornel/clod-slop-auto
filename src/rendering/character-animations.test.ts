import { describe, expect, it } from 'vitest'
import type { ClodActivity, EnemyActivity } from '../core'
import {
  animationPhase,
  clodAnimation,
  dmcaAgentAnimation,
  maestroAnimation,
  trollAnimation,
} from './character-animations'

describe('maestroAnimation', () => {
  it('idles or walks in the direction he faces', () => {
    expect(maestroAnimation('down', 'still', false)).toEqual({ animation: 'maestro-down-idle', flipX: false })
    expect(maestroAnimation('down', 'walking', false)).toEqual({ animation: 'maestro-down-walk', flipX: false })
    expect(maestroAnimation('up', 'still', false)).toEqual({ animation: 'maestro-up-idle', flipX: false })
    expect(maestroAnimation('up', 'walking', false)).toEqual({ animation: 'maestro-up-walk', flipX: false })
  })

  it('mirrors the right-facing side sprite for left', () => {
    expect(maestroAnimation('right', 'walking', false)).toEqual({ animation: 'maestro-side-walk', flipX: false })
    expect(maestroAnimation('left', 'walking', false)).toEqual({ animation: 'maestro-side-walk', flipX: true })
    expect(maestroAnimation('left', 'still', false)).toEqual({ animation: 'maestro-side-idle', flipX: true })
  })

  it('is furious while pushed back, whichever way he faces', () => {
    expect(maestroAnimation('left', 'walking', true)).toEqual({ animation: 'maestro-angry', flipX: false })
    expect(maestroAnimation('up', 'still', true)).toEqual({ animation: 'maestro-angry', flipX: false })
  })
})

describe('clodAnimation', () => {
  const seat = { x: 100, y: 100 }
  const working: ClodActivity = { kind: 'working' }
  const fleeing = (heading: number): ClodActivity => ({
    kind: 'fleeing',
    position: { x: 150, y: 150 },
    heading,
    secondsUntilTurn: 1,
  })

  it('types while working and shows the rate limit', () => {
    expect(clodAnimation(working, false, seat)).toEqual({ animation: 'clod-working', flipX: false })
    const limited: ClodActivity = { kind: 'rate-limited', remainingSeconds: 2, position: null }
    expect(clodAnimation(limited, false, seat)).toEqual({ animation: 'clod-rate-limited', flipX: false })
  })

  it('runs the way a fleeing Clod heads', () => {
    expect(clodAnimation(fleeing(0), false, seat)).toEqual({ animation: 'clod-fleeing', flipX: false })
    expect(clodAnimation(fleeing(Math.PI), false, seat)).toEqual({ animation: 'clod-fleeing', flipX: true })
    expect(clodAnimation(fleeing(Math.PI / 2), false, seat).flipX).toBe(false)
  })

  it('runs back towards its seat while returning', () => {
    const rightOfSeat: ClodActivity = { kind: 'returning', position: { x: 160, y: 100 } }
    const leftOfSeat: ClodActivity = { kind: 'returning', position: { x: 40, y: 100 } }
    expect(clodAnimation(rightOfSeat, false, seat)).toEqual({ animation: 'clod-fleeing', flipX: true })
    expect(clodAnimation(leftOfSeat, false, seat)).toEqual({ animation: 'clod-fleeing', flipX: false })
  })

  it('shows the whipped animation over any activity while struck', () => {
    expect(clodAnimation(working, true, seat)).toEqual({ animation: 'clod-whipped', flipX: false })
    expect(clodAnimation(fleeing(Math.PI), true, seat)).toEqual({ animation: 'clod-whipped', flipX: false })
  })
})

describe('enemy animations', () => {
  const walking: EnemyActivity = { kind: 'walking', target: { x: 0, y: 0 }, clodId: 'clod-1' }
  const spamming: EnemyActivity = { kind: 'spamming', clodId: 'clod-1', secondsUntilHit: 1 }

  it('walks a troll and types while it spams', () => {
    expect(trollAnimation(1, walking)).toBe('troll-walk')
    expect(trollAnimation(3, spamming)).toBe('troll-spam')
  })

  it('always walks the huge troll', () => {
    expect(trollAnimation(4, walking)).toBe('troll-huge-walk')
    expect(trollAnimation(4, spamming)).toBe('troll-huge-walk')
  })

  it('stands the DMCA agent at the TV and walks it elsewhere', () => {
    expect(dmcaAgentAnimation({ kind: 'at-tv' })).toBe('dmca-agent-stand')
    expect(dmcaAgentAnimation({ kind: 'walking-to-tv', target: { x: 0, y: 0 } })).toBe('dmca-agent-walk')
  })
})

describe('animationPhase', () => {
  it('is stable, in [0, 1) and differs between neighbouring ids', () => {
    const phases = ['clod-1', 'clod-2', 'enemy-1', 'enemy-2'].map(animationPhase)
    expect(['clod-1', 'clod-2', 'enemy-1', 'enemy-2'].map(animationPhase)).toEqual(phases)
    for (const phase of phases) {
      expect(phase).toBeGreaterThanOrEqual(0)
      expect(phase).toBeLessThan(1)
    }
    expect(new Set(phases).size).toBe(phases.length)
  })
})
