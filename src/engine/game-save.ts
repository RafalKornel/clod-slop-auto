import { Clod, PortProgress } from '../core'
import type { GameState } from '../core'
import { applyOfficeLevel, withOfficeOffer, withShopPrices, withWhipOffer } from '../game'
import type { GameTuning, OfficeLevels } from '../game'
import { SAVE_VERSION } from './game-save-format'
import type { SavedGame } from './game-save-format'

/** What of `state` is kept: the progress of the game, not the moment of play. */
export function snapshotGame(state: GameState): SavedGame {
  return {
    version: SAVE_VERSION,
    officeLevel: state.office.level,
    unlockedOfficeLevel: state.shop.unlockedOfficeLevel,
    progress: {
      stage: state.progress.stage,
      completion: state.progress.completion,
      completedStages: state.progress.completedStages,
    },
    whipLevel: state.player.whipLevel,
    tokens: state.tokens,
    tokenRemainder: state.tokenRemainder,
    // Desks come only from the office levels, so a Clod's desk is found by its index there.
    clods: state.clods.flatMap((clod) => {
      const deskIndex = state.office.desks.findIndex((desk) => desk.id === clod.deskId)
      if (deskIndex < 0) return []
      return [{ id: clod.id, deskIndex, tier: clod.tier, motivation: clod.motivation }]
    }),
    nextEntityNumber: state.nextEntityNumber,
  }
}

/**
 * The game as it was saved, built on `base` (the fresh level 1 start, with no tokens). The office
 * is rebuilt by applying each level's layout in order, so its desks and their ids come back. Prices
 * and offers are derived again by the game's own rules. Enemies, positions and timers start over.
 * Gives null if the save does not fit the levels or the whip.
 */
export function restoreGame(
  save: SavedGame,
  base: GameState,
  tuning: GameTuning,
  levels: OfficeLevels,
): GameState | null {
  if (save.officeLevel > levels.length) return null
  if (save.whipLevel > tuning.whip.upgrade.maxLevel) return null
  let state = base
  for (let level = base.office.level + 1; level <= save.officeLevel; level += 1) {
    const layout = levels[level - 1]
    if (layout === undefined) return null
    state = applyOfficeLevel(state, level, layout)
  }
  const clods = save.clods.flatMap((saved) => {
    const desk = state.office.desks[saved.deskIndex]
    if (desk === undefined) return []
    return [
      new Clod({
        id: saved.id,
        deskId: desk.id,
        tier: saved.tier,
        motivation: saved.motivation,
        activity: { kind: 'working' },
        frenzy: { kind: 'calm' },
      }),
    ]
  })
  state = state.withClods(clods)
  state = state.consumeEntityNumbers(Math.max(0, save.nextEntityNumber - state.nextEntityNumber))
  state = state.earn(save.tokens).withTokenRemainder(save.tokenRemainder)
  state = state.withProgress(
    new PortProgress({
      stage: save.progress.stage,
      completion: save.progress.completion,
      completedStages: save.progress.completedStages,
    }),
  )
  state = state.withShop(state.shop.withUnlockedOfficeLevel(save.unlockedOfficeLevel))
  state = state.withPlayer(state.player.whipUpgradedTo(save.whipLevel))
  state = withShopPrices(state, tuning.shop)
  state = withOfficeOffer(state, tuning.office, levels.length)
  return withWhipOffer(state, tuning.whip)
}
