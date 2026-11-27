import {
  DmcaAgent,
  STAGE_NAMES,
  Troll,
  isDeskSpotOpen,
  isTierUnlocked,
  nextMilestone,
  nextTier,
} from '../../core'
import type { Clod, Enemy, GameState } from '../../core'
import { isNearTv } from '../../game'
import type { GameTuning } from '../../game'
import type { Session } from './session'

const percent = (share: number): number => Math.round(share * 1000) / 10

function nextUpgrade(state: GameState, clod: Clod): string {
  if (clod.tier === 'ultra') return 'top tier'
  const next = nextTier(clod.tier)
  if (next.kind === 'maxed') return 'top tier'
  if (!isTierUnlocked(next.tier, state.progress.stage)) return `${next.tier} locked until a later stage`
  return `${next.tier} for ${state.shop.tierUpgradePrices[clod.tier]}`
}

function describeEnemy(state: GameState, enemy: Enemy, tuning: GameTuning) {
  const level = enemy instanceof Troll || enemy instanceof DmcaAgent ? enemy.level : 0
  return {
    id: enemy.id,
    kind: enemy.kind,
    level,
    healthPercent: percent(enemy.healthFraction),
    doing: enemy.activity.kind,
    clod: enemy.clodId ?? 'none',
    blockingProgress:
      enemy instanceof DmcaAgent && isNearTv(enemy.position, state.office.tv.bounds, tuning.dmca.nearRadius),
  }
}

/** What the player can see right now: the HUD, the prompts and the figures, in compact form. */
export function observe(session: Session, tuning: GameTuning) {
  const state = session.state()
  const { progress, shop, office, player } = state
  const milestone = nextMilestone(progress.stage, progress.completion)
  const occupied = new Set(state.clods.map((clod) => clod.deskId))
  return {
    time: Math.round(session.time() * 10) / 10,
    status: session.status(),
    tokens: state.tokens,
    stage: STAGE_NAMES[progress.stage],
    stagePercent: percent(progress.completion),
    stagesDone: progress.completedStages.length,
    nextMilestone: milestone.kind === 'pending' ? milestone.milestone.label : 'none',
    officeLevel: office.level,
    whipLevel: player.whipLevel,
    prices: {
      clod: shop.clodPrice,
      desk: shop.deskPrice,
      officeUpgrade:
        shop.officeUpgrade.kind === 'available' ? shop.officeUpgrade.price : shop.officeUpgrade.kind,
      whipUpgrade:
        shop.whipUpgrade.kind === 'available'
          ? shop.whipUpgrade.unlocks === 'none'
            ? `${shop.whipUpgrade.price} (stronger whip)`
            : `${shop.whipUpgrade.price} (unlocks ${shop.whipUpgrade.unlocks})`
          : shop.whipUpgrade.kind,
    },
    clods: state.clods.map((clod) => ({
      id: clod.id,
      tier: clod.tier,
      status: clod.activity.kind,
      motivationPercent: Math.round(clod.motivation * 100),
      frenzy: clod.frenzy.kind,
      subagents: state.subagentsOf(clod.id).length,
      upgrade: nextUpgrade(state, clod),
    })),
    enemies: state.enemies.map((enemy) => describeEnemy(state, enemy, tuning)),
    emptyDesks: office.desks.filter((desk) => !occupied.has(desk.id)).map((desk) => desk.id),
    openDeskSpots: office.deskSpots.filter((spot) => isDeskSpotOpen(spot, progress)).map((spot) => spot.id),
    lockedDeskSpots: office.deskSpots.filter((spot) => !isDeskSpotOpen(spot, progress)).length,
  }
}

export type Observation = ReturnType<typeof observe>
