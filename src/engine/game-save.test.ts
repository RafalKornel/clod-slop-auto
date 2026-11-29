import { describe, expect, it } from 'vitest'
import { Clod, PortProgress } from '../core'
import type { GameState } from '../core'
import { applyOfficeLevel, withOfficeOffer, withShopPrices, withWhipOffer } from '../game'
import { OFFICE_LEVELS, createOfficeScene } from '../scenes'
import { restoreGame, snapshotGame } from './game-save'
import { parseSavedGame } from './game-save-format'
import type { SavedClod } from './game-save-format'

const scene = createOfficeScene()
const { tuning, levels } = scene.config

/** A mid-game state: two offices levels, a second Clod, whip level 2, stage 2 underway. */
function midGame(): GameState {
  const layout = OFFICE_LEVELS[1]
  if (layout === undefined) throw new Error('no level 2')
  let state = applyOfficeLevel(scene.initialState, 2, layout)
  const desk = state.office.desks[1]
  if (desk === undefined) throw new Error('no second desk')
  state = state.addClod(
    new Clod({
      id: `clod-${state.nextEntityNumber}`,
      deskId: desk.id,
      tier: 'pro',
      motivation: 0.35,
      activity: { kind: 'fleeing', position: { x: 10, y: 20 }, heading: 1, secondsUntilTurn: 2 },
      frenzy: { kind: 'frenzied', remainingSeconds: 4 },
    }),
  )
  state = state.earn(123_456).withTokenRemainder(0.25)
  state = state.withPlayer(state.player.whipUpgradedTo(2))
  state = state.withProgress(
    new PortProgress({ stage: 'it-runs', completion: 0.4, completedStages: ['it-boots'] }),
  )
  state = state.withShop(state.shop.withUnlockedOfficeLevel(3))
  state = withShopPrices(state, tuning.shop)
  state = withOfficeOffer(state, tuning.office, levels.length)
  return withWhipOffer(state, tuning.whip)
}

/** The save as it would be written to and read back from storage. */
function roundTrip(state: GameState): GameState | null {
  const text = JSON.stringify(snapshotGame(state))
  const save = parseSavedGame(text)
  if (save === null) return null
  return restoreGame(save, scene.initialState, tuning, levels)
}

describe('game save', () => {
  it('restores the progress of a mid-game state', () => {
    const state = midGame()
    const restored = roundTrip(state)
    expect(restored).not.toBeNull()
    if (restored === null) return
    expect(restored.office.level).toBe(2)
    expect(restored.office.desks).toEqual(state.office.desks)
    expect(restored.clods.map((clod) => [clod.id, clod.deskId, clod.tier, clod.motivation])).toEqual(
      state.clods.map((clod) => [clod.id, clod.deskId, clod.tier, clod.motivation]),
    )
    expect(restored.tokens).toBe(123_456)
    expect(restored.tokenRemainder).toBe(0.25)
    expect(restored.player.whipLevel).toBe(2)
    expect(restored.progress).toEqual(state.progress)
    expect(restored.nextEntityNumber).toBe(state.nextEntityNumber)
  })

  it('derives the same prices and offers as the state it was saved from', () => {
    const state = midGame()
    const restored = roundTrip(state)
    expect(restored?.shop).toEqual(state.shop)
  })

  it('resets the Clod activity and the enemies, which are not kept', () => {
    const restored = roundTrip(midGame())
    expect(restored?.clods.every((clod) => clod.activity.kind === 'working')).toBe(true)
    expect(restored?.clods.every((clod) => clod.frenzy.kind === 'calm')).toBe(true)
    expect(restored?.enemies).toEqual([])
  })

  it('keeps new ids apart from the saved ones', () => {
    const state = midGame()
    const restored = roundTrip(state)
    const desk = restored?.office.desks[0]
    if (restored === null || desk === undefined) throw new Error('restore failed')
    const next = restored.addClod(
      new Clod({
        id: `clod-${restored.nextEntityNumber}`,
        deskId: desk.id,
        tier: 'free',
        motivation: 0.5,
        activity: { kind: 'working' },
        frenzy: { kind: 'calm' },
      }),
    )
    const ids = next.clods.map((clod) => clod.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('gives null when the save asks for more office levels or whip levels than exist', () => {
    const save = snapshotGame(midGame())
    const tooManyLevels = { ...save, officeLevel: levels.length + 1 }
    const tooHighWhip = { ...save, whipLevel: tuning.whip.upgrade.maxLevel + 1 }
    expect(restoreGame(tooManyLevels, scene.initialState, tuning, levels)).toBeNull()
    expect(restoreGame(tooHighWhip, scene.initialState, tuning, levels)).toBeNull()
  })

  it('drops a Clod whose desk is not in the save', () => {
    const save = snapshotGame(midGame())
    const orphan: SavedClod = { id: 'clod-99', deskIndex: 40, tier: 'free', motivation: 0.5 }
    const restored = restoreGame({ ...save, clods: [...save.clods, orphan] }, scene.initialState, tuning, levels)
    expect(restored?.clods.map((clod) => clod.id)).not.toContain('clod-99')
  })
})
