import { describe, expect, it } from 'vitest'
import { ANIMATIONS } from '../assets'
import { PortProgress, Player, STAGE_MILESTONES, STAGE_ORDER } from '../core'
import { deskSpotCommands } from './desk-spots'
import { dropShadow } from './drop-shadow'
import { drumKitCommands } from './drum-kit'
import { highlightedInteractable } from './highlight'
import { dashedOutlineCommands } from './outline'
import { makeState } from './test-fixtures'
import { tvBarFraction, tvCommands, tvPercent, tvSubStage } from './tv'
import { tvStandBounds } from './tv-stand'
import { workDeskCommands } from './work-desk'

describe('highlight selection', () => {
  const base = makeState()
  it('picks the nearest interactable within range', () => {
    const state = base.withPlayer(new Player({ ...base.player, position: { x: 96, y: 75 } }))
    expect(highlightedInteractable(state, 48)).toMatchObject({ kind: 'clod' })
  })
  it('picks nothing out of range', () => {
    const state = base.withPlayer(new Player({ ...base.player, position: { x: 10, y: 180 } }))
    expect(highlightedInteractable(state, 20)).toBeNull()
  })
})

describe('desk spots', () => {
  const spot = {
    id: 'spot-1',
    bounds: { x: 0, y: 0, width: 64, height: 32 },
    seat: { x: 32, y: 40 },
    gate: { kind: 'none' },
  } as const
  const start = new PortProgress({ stage: 'it-boots', completion: 0, completedStages: [] })
  it('draws a ghost fill and dashed edges', () => {
    expect(deskSpotCommands(spot, start).length).toBeGreaterThan(8)
  })
  it('draws a dim locked placeholder until the milestone is reached', () => {
    const gated = { ...spot, gate: { kind: 'milestone', number: 1 } } as const
    const locked = deskSpotCommands(gated, start)
    const buyable = deskSpotCommands(gated, start.withCompletion(0.25))
    expect(buyable).toEqual(deskSpotCommands(spot, start))
    expect(locked.length).toBeGreaterThan(1)
    const rects = (commands: typeof locked) =>
      commands.map((command) => {
        if (command.kind !== 'rect') throw new Error('expected rects only')
        return command
      })
    const colors = new Set(rects(buyable).map((command) => command.color))
    for (const command of rects(locked)) {
      expect(colors.has(command.color)).toBe(false)
      expect(command.bounds.x).toBeGreaterThanOrEqual(spot.bounds.x)
      expect(command.bounds.y).toBeGreaterThanOrEqual(spot.bounds.y)
      expect(command.bounds.x + command.bounds.width).toBeLessThanOrEqual(spot.bounds.width)
      expect(command.bounds.y + command.bounds.height).toBeLessThanOrEqual(spot.bounds.height)
    }
  })
  it('leaves gaps along an edge', () => {
    const dashes = dashedOutlineCommands({ x: 0, y: 0, width: 28, height: 4 }, 4, 3, 1, '#fff')
    const top = dashes.filter((c) => c.kind === 'rect' && c.bounds.y === 0 && c.bounds.height === 1)
    expect(top).toHaveLength(4)
  })
})

describe('TV', () => {
  const tv = { bounds: { x: 0, y: 0, width: 80, height: 24 } }
  const progress = new PortProgress({ stage: 'it-runs', completion: 0.25, completedStages: ['it-boots'] })
  const texts = (commands: ReturnType<typeof tvCommands>) =>
    commands.flatMap((c) => (c.kind === 'text' ? [c] : []))
  const still = { phase: 0, speed: 0 }
  const barSteps = (commands: ReturnType<typeof tvCommands>) =>
    commands.flatMap((c) => (c.kind === 'rect' && c.color.startsWith('rgb(') ? [c] : []))
  it('shows a large percent, the sub-stage and a bar filled to completion', () => {
    const commands = tvCommands(tv, progress, still)
    const [percent, subStage] = texts(commands)
    expect(percent?.text).toBe('25%')
    expect(subStage?.text).toBe('Player model')
    expect(percent?.size).toBeGreaterThan(subStage?.size ?? Infinity)
    const filled = barSteps(commands).reduce((width, step) => width + step.bounds.width, 0)
    expect(filled).toBeCloseTo(66 * 0.25)
    expect(tvBarFraction(progress)).toBe(0.25)
  })
  it('runs a gradient from blue to pink along the bar', () => {
    const done = new PortProgress({ stage: 'modding', completion: 1, completedStages: STAGE_ORDER })
    const steps = barSteps(tvCommands(tv, done, still))
    expect(steps[0]?.color).toBe('rgb(109, 151, 196)')
    expect(steps.at(-1)?.color).toBe('rgb(203, 111, 156)')
  })
  it('lightens the filled part where the pulse is, only while progress advances', () => {
    const colors = (speed: number) => barSteps(tvCommands(tv, progress, { phase: 0.5, speed })).map((c) => c.color)
    const middle = Math.floor(colors(0).length / 2)
    expect(colors(1)[middle]).not.toBe(colors(0)[middle])
    expect(colors(1)[0]).toBe(colors(0)[0])
  })
  it('fits every sub-stage and keeps the text inside the screen', () => {
    for (const stage of STAGE_ORDER) {
      for (const milestone of STAGE_MILESTONES[stage]) {
        const at = new PortProgress({ stage, completion: milestone.reachedAt - 0.01, completedStages: [] })
        expect(tvSubStage(at, 74)).toBe(milestone.label)
        for (const { position, size } of texts(tvCommands(tv, at, still))) {
          expect(position.y - size / 2).toBeGreaterThanOrEqual(3)
          expect(position.y + size / 2).toBeLessThanOrEqual(21)
        }
      }
    }
  })
  it('says complete once the last milestone is reached', () => {
    const done = new PortProgress({ stage: 'modding', completion: 1, completedStages: STAGE_ORDER })
    expect(tvSubStage(done, 74)).toBe('Complete')
    expect(tvPercent(done)).toBe('100%')
  })
  it('drops the sub-stage when it does not fit', () => {
    expect(tvSubStage(progress, 20)).toBe('')
  })
})

describe('drum kit', () => {
  it('draws its drop shadow, then its sprite over the kit bounds', () => {
    const bounds = { x: 10, y: 20, width: 64, height: 40 }
    expect(drumKitCommands({ bounds }, null)).toEqual([
      dropShadow('drum-kit', bounds),
      { kind: 'sprite', sprite: 'drum-kit', bounds, flipX: false, alpha: 1 },
    ])
  })
})

describe('work desk', () => {
  const desk = { id: 'desk-1', bounds: { x: 216, y: 100, width: 48, height: 32 }, seat: { x: 240, y: 140 } } as const
  const sprite = (time: number): string => {
    const command = workDeskCommands(desk, time, null).find((c) => c.kind === 'sprite')
    return command?.kind === 'sprite' ? command.sprite : ''
  }

  it('fills the desk bounds with the animated desk sprite, over its drop shadow', () => {
    expect(workDeskCommands(desk, 0, null)).toEqual([
      expect.objectContaining({ kind: 'sprite-shadow' }),
      expect.objectContaining({ kind: 'sprite', bounds: desk.bounds, alpha: 1 }),
    ])
    expect(sprite(0)).toMatch(/^work-desk-\d+$/)
  })

  it('flickers through every frame', () => {
    const frames = new Set([0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1].map(sprite))
    expect(frames).toEqual(new Set(ANIMATIONS['work-desk'].frames))
  })
})

describe('TV stand', () => {
  it('sits centred under the TV, just above its top edge', () => {
    const stand = tvStandBounds({ bounds: { x: 280, y: 16, width: 80, height: 24 } })
    expect(stand).toEqual({ x: 272, y: 12, width: 96, height: 32 })
  })
})
