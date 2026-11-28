import { describe, expect, it, vi } from 'vitest'
import { DmcaAgent, Player } from '../core'
import { interpolateState } from './interpolate'
import { createRenderer } from './renderer'
import { TEST_CONFIG, makeDmcaAgent, makeRecordingSurface, makeState, makeSubagent } from './test-fixtures'

const viewport = { width: 704, height: 512, clientOrigin: { x: 50, y: 30 } }

describe('interpolateState', () => {
  const previous = makeState()
  const current = previous
    .withPlayer(new Player({ ...previous.player, position: { x: 120, y: 140 } }))
    .withEnemies(previous.enemies.map((troll) => troll.movedTo({ x: 220, y: 100 })))

  it('blends player and troll positions', () => {
    const state = interpolateState(previous, current, 0.5)
    expect(state.player.position).toEqual({ x: 110, y: 130 })
    expect(state.enemies[0]?.position).toEqual({ x: 210, y: 100 })
  })

  it('returns the endpoints at alpha 0 and 1', () => {
    expect(interpolateState(previous, current, 0).player.position).toEqual(previous.player.position)
    expect(interpolateState(previous, current, 1).player.position).toEqual(current.player.position)
  })

  it('blends subagent positions, and draws a new one where it is', () => {
    const at = (x: number) => makeSubagent({ position: { x, y: 100 } })
    const after = current.withSubagents([at(160)])
    expect(interpolateState(previous.withSubagents([at(150)]), after, 0.5).subagents[0]?.position.x).toBe(155)
    expect(interpolateState(previous, after, 0.5).subagents[0]?.position.x).toBe(160)
  })

  it('blends DMCA agent positions and keeps its kind', () => {
    const at = (x: number) => makeDmcaAgent({ position: { x, y: 40 } })
    const state = interpolateState(previous.withEnemies([at(250)]), current.withEnemies([at(260)]), 0.5)
    expect(state.enemies[0]).toBeInstanceOf(DmcaAgent)
    expect(state.enemies[0]?.position.x).toBe(255)
  })

  it('draws a new troll where it is', () => {
    const state = interpolateState(previous.withEnemies([]), current, 0.5)
    expect(state.enemies[0]?.position).toEqual({ x: 220, y: 100 })
  })
})

describe('createRenderer', () => {
  it('clears, then draws through the surface', () => {
    const surface = makeRecordingSurface(viewport)
    const state = makeState()
    createRenderer(surface, TEST_CONFIG).render({ previous: state, current: state, alpha: 1, timeSeconds: 0, floaters: [], hits: [], impacts: [], whipKicks: [], pointer: { kind: 'away' } })
    expect(surface.calls[0]?.method).toBe('clear')
    expect(surface.calls.some((call) => call.method === 'fillRect')).toBe(true)
  })

  it('exposes screenToWorld and worldToScreen that invert the drawn camera', () => {
    const surface = makeRecordingSurface(viewport)
    const state = makeState()
    const renderer = createRenderer(surface, TEST_CONFIG)
    renderer.render({ previous: state, current: state, alpha: 1, timeSeconds: 0, floaters: [], hits: [], impacts: [], whipKicks: [], pointer: { kind: 'away' } })
    // 512 px tall: zoom 2 (round(512 / 320)).
    const { scale, offset } = renderer.camera()
    expect(scale).toBe(2)
    const world = renderer.screenToWorld({
      x: viewport.clientOrigin.x + offset.x + 40,
      y: viewport.clientOrigin.y + offset.y + 60,
    })
    expect(world.x).toBeCloseTo(20)
    expect(world.y).toBeCloseTo(30)
    expect(renderer.worldToScreen({ x: 20, y: 30 })).toEqual({ x: offset.x + 40, y: offset.y + 60 })
  })

  it('follows the player and re-reads the office bounds', () => {
    const surface = makeRecordingSurface({ width: 200, height: 150, clientOrigin: { x: 0, y: 0 } })
    const renderer = createRenderer(surface, TEST_CONFIG)
    const state = makeState()
    renderer.render({ previous: state, current: state, alpha: 1, timeSeconds: 0, floaters: [], hits: [], impacts: [], whipKicks: [], pointer: { kind: 'away' } })
    const before = renderer.worldToScreen({ x: 0, y: 0 })
    const moved = state.withPlayer(new Player({ ...state.player, position: { x: 200, y: 120 } }))
    renderer.render({ previous: moved, current: moved, alpha: 1, timeSeconds: 0, floaters: [], hits: [], impacts: [], whipKicks: [], pointer: { kind: 'away' } })
    expect(renderer.worldToScreen({ x: 0, y: 0 }).x).toBeLessThan(before.x)
  })
})

describe('hitbox debug view', () => {
  const render = (flag: boolean | undefined): number => {
    const surface = makeRecordingSurface(viewport)
    const state = makeState()
    vi.stubGlobal('window', flag === undefined ? {} : { showHitboxes: flag })
    try {
      createRenderer(surface, TEST_CONFIG).render({
        previous: state,
        current: state,
        alpha: 1,
        timeSeconds: 0,
        floaters: [],
        hits: [], impacts: [], whipKicks: [],
        pointer: { kind: 'away' },
      })
    } finally {
      vi.unstubAllGlobals()
    }
    return surface.calls.length
  }

  it('adds the hitbox calls only while window.showHitboxes is true', () => {
    const off = render(false)
    const on = render(true)
    expect(on).toBeGreaterThan(off)
    expect(render(undefined)).toBe(off)
  })
})
