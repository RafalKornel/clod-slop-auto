import { describe, expect, it } from 'vitest'
import type { GameState } from '../core'
import type { DrawCommand } from './draw-command'
import { buildDrawList } from './draw-list'
import { makeState } from './test-fixtures'

function sprites(commands: readonly DrawCommand[]): string[] {
  return commands.flatMap((command) => (command.kind === 'sprite' ? [command.sprite] : []))
}

function texts(commands: readonly DrawCommand[]): string[] {
  return commands.flatMap((command) => (command.kind === 'text' ? [command.text] : []))
}

describe('buildDrawList', () => {
  it('is deterministic', () => {
    const state = makeState()
    expect(buildDrawList(state, 1)).toEqual(buildDrawList(state, 1))
  })

  it('draws the floor first', () => {
    const [first] = buildDrawList(makeState(), 0)
    expect(first).toMatchObject({ kind: 'rect', bounds: { width: 320, height: 192 } })
  })

  it('draws a sprite for each entity', () => {
    expect(sprites(buildDrawList(makeState(), 0))).toEqual(
      expect.arrayContaining(['clod-working', 'troll', 'player-down']),
    )
  })

  it('orders figures back to front by their feet', () => {
    // Clod feet at y=98, troll at 112, player at 132.
    expect(sprites(buildDrawList(makeState(), 0))).toEqual(['clod-working', 'troll', 'player-down'])
  })

  it('picks Clod sprites and labels from activity', () => {
    const state: GameState = {
      ...makeState(),
      clods: [
        {
          id: 'clod-1',
          deskId: 'desk-1',
          tier: 'free',
          motivation: 0,
          activity: { kind: 'rate-limited', remainingSeconds: 2.2 },
        },
      ],
    }
    const list = buildDrawList(state, 0)
    expect(sprites(list)).toContain('clod-rate-limited')
    expect(texts(list)).toContain('3s')
  })

  it('skips a Clod whose desk is missing', () => {
    const base = makeState()
    const state: GameState = { ...base, office: { ...base.office, desks: [] } }
    expect(sprites(buildDrawList(state, 0))).not.toContain('clod-working')
  })

  it('mirrors the side sprite for facing left but not right', () => {
    const base = makeState()
    const flipFor = (facing: 'left' | 'right'): boolean | null => {
      const list = buildDrawList({ ...base, player: { ...base.player, facing } }, 0)
      const found = list.find((c) => c.kind === 'sprite' && c.sprite === 'player-side')
      return found !== undefined && found.kind === 'sprite' ? found.flipX : null
    }
    expect(flipFor('left')).toBe(true)
    expect(flipFor('right')).toBe(false)
  })

  it('draws the whip line only while swinging', () => {
    const base = makeState()
    const idle = buildDrawList(base, 0)
    const swinging = buildDrawList(
      {
        ...base,
        player: {
          ...base.player,
          whip: { kind: 'swinging', aimAngle: 0, arcWidth: 1.6, range: 50, progress: 0.3 },
        },
      },
      0,
    )
    expect(idle.some((c) => c.kind === 'line')).toBe(false)
    expect(swinging.some((c) => c.kind === 'line')).toBe(true)
  })

  it('scales the motivation bar with motivation', () => {
    const barWidths = buildDrawList(makeState(), 0).flatMap((c) =>
      c.kind === 'rect' && c.bounds.height === 4 && c.bounds.width !== 21.6 ? [c.bounds.width] : [],
    )
    expect(barWidths).toEqual([28, 14])
  })

  it('marks spamming trolls', () => {
    const base = makeState()
    const state: GameState = {
      ...base,
      trolls: base.trolls.map((troll) => ({
        ...troll,
        activity: { kind: 'spamming', clodId: 'clod-1' },
      })),
    }
    expect(texts(buildDrawList(state, 0))).toContain('@#!?')
  })
})
