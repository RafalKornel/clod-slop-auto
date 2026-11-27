import { rectAround, sweepFraction } from '../core'
import type { HitBoxSize } from '../core'
import type { Clod, Enemy, GameEvent, GameState, RandomSource, StepInput, StepResult, Vec2 } from '../core'
import { sweepEntryForRect } from './arc'
import type { Sector } from './arc'
import { hitClod } from './clod-hit'
import { rollCritical, whipLevelSteps } from './critical'
import type { Rule } from './step-result'
import { unchanged } from './step-result'
import { planSwing } from './whip-aim'
import { whipStats } from './whip-stats'
import type { WhipStats } from './whip-stats'
import { damageEnemy } from './enemies'
import { enemyTuning } from './enemy-tuning'
import { spreadBy } from './randomness'
import type { GameTuning } from './tuning'

/**
 * The part of a swing's arc the leading edge crossed in one step, as fractions
 * of the arc (0 at the trailing start, 1 at the far end). A target is hit when
 * its entry fraction is in `(from, to]`.
 */
type SweptRange = { readonly from: number; readonly to: number }

/** Before any swing: a window that includes the very start of the arc. */
const BEFORE_START = -1

/**
 * Hits every Clod and enemy in the sector that the leading edge reaches within
 * `swept`: Clods first, then enemies, in state order. `stats` are the whip's
 * current upgrade stats (refill per Clod hit, damage per enemy hit). Targets the
 * swing already hit are skipped, and new hits are recorded on the swing: targets
 * and the player move, so one can enter a later part of the arc again.
 */
function sweep(
  state: GameState,
  sector: Sector,
  swept: SweptRange,
  stats: WhipStats,
  fullTuning: GameTuning,
  random: RandomSource,
): StepResult {
  const tuning = fullTuning.whip
  const whipSteps = whipLevelSteps(state.player.whipLevel, tuning.upgrade.maxLevel)
  const inSweep = (entry: number | null): boolean =>
    entry !== null && entry > swept.from && entry <= swept.to
  const reachedBox = (center: Vec2, size: HitBoxSize): boolean =>
    inSweep(sweepEntryForRect(sector, rectAround(center, size.width, size.height)))
  const alreadyHit = state.player.whip.kind === 'swinging' ? state.player.whip.hitIds : []
  const hitIds: (Clod['id'] | Enemy['id'])[] = []
  let current = state
  const events: GameEvent[] = []
  let tokens = 0
  const clods = state.clods.map((clod) => {
    if (alreadyHit.includes(clod.id)) return clod
    const at = state.office.positionOf(clod)
    if (at === null) return clod
    if (!reachedBox(at, tuning.clodHitBox)) return clod
    hitIds.push(clod.id)
    const tier = fullTuning.tiers[clod.tier]
    const effects = { ...tier, refillPerHit: tier.refillPerHit + stats.refillBonus }
    const { critical, frenzy } = fullTuning
    const hit = hitClod(clod, tuning, effects, critical, frenzy, whipSteps, random)
    events.push(...hit.events)
    tokens += hit.tokens
    return hit.clod
  })
  current = current.withClods(clods).earn(tokens)
  for (const enemy of state.enemies) {
    if (alreadyHit.includes(enemy.id)) continue
    const body = enemyTuning(fullTuning, enemy)
    if (!reachedBox(enemy.position, body.hitBox)) continue
    hitIds.push(enemy.id)
    const spread = body.randomness.damageTaken
    const scattered = Math.max(1, Math.round(spreadBy(stats.enemyDamage, spread, random)))
    const roll = rollCritical(fullTuning.critical.enemyDamage, fullTuning.critical.whipLevelMod, whipSteps, random)
    const damage = Math.round(scattered * roll.multiplier)
    const defeatTokens = body.defeatTokens
    const damaged = damageEnemy(current, enemy.id, damage, roll.critical, defeatTokens)
    current = damaged.state
    events.push(...damaged.events)
  }
  return { state: current.withPlayer(current.player.recordSwingHits(hitIds)), events }
}

/** Starts a new swing. Hits what the edge reaches at its start. */
function crack(state: GameState, fullTuning: GameTuning, random: RandomSource): StepResult {
  const stats = whipStats(fullTuning, state.player.whipLevel)
  const plan = planSwing(state, fullTuning, stats.range, stats.arcWidth)
  const started = state.withPlayer(
    state.player.startSwing({
      aimAngle: plan.aimAngle,
      startAngle: plan.startAngle,
      arcWidth: stats.arcWidth,
      range: stats.range,
    }),
  )
  const sector: Sector = {
    origin: state.player.position,
    startAngle: plan.startAngle,
    arcWidth: stats.arcWidth,
    range: stats.range,
  }
  const hits = sweep(
    started,
    sector,
    { from: BEFORE_START, to: sweepFraction(0) },
    stats,
    fullTuning,
    random,
  )
  return {
    state: hits.state,
    events: [{ kind: 'whip-cracked', aimAngle: plan.aimAngle }, ...hits.events],
  }
}

/** Moves the swing on by one step, hitting what the leading edge passes on the way. */
function advance(
  state: GameState,
  swing: Extract<GameState['player']['whip'], { readonly kind: 'swinging' }>,
  stepSeconds: number,
  fullTuning: GameTuning,
  random: RandomSource,
): StepResult {
  const stats = whipStats(fullTuning, state.player.whipLevel)
  const progress = swing.progress + stepSeconds / stats.swingSeconds
  const swept: SweptRange = {
    from: sweepFraction(swing.progress),
    to: sweepFraction(progress),
  }
  const sector: Sector = {
    origin: state.player.position,
    startAngle: swing.startAngle,
    arcWidth: swing.arcWidth,
    range: swing.range,
  }
  const hits = sweep(state, sector, swept, stats, fullTuning, random)
  return {
    state: hits.state.withPlayer(hits.state.player.advanceSwing(progress)),
    events: hits.events,
  }
}

/**
 * Whether this step's input starts a new swing: a whip press while the whip is ready. `state` is
 * the state before the whip rule runs. The swing's duration is its cooldown.
 */
export function startsSwing(state: GameState, input: StepInput): boolean {
  const pressed = input.actions.some((candidate) => candidate.kind === 'whip')
  return pressed && state.player.whip.kind === 'ready'
}

/**
 * A swing in progress advances, and whip presses during it are ignored (not queued).
 * With the whip ready, a press starts a new swing; otherwise nothing happens.
 */
export function createWhipRule(tuning: GameTuning): Rule {
  return (state, input) => {
    if (startsSwing(state, input)) return crack(state, tuning, input.random)
    const whip = state.player.whip
    if (whip.kind === 'swinging') {
      return advance(state, whip, input.stepSeconds, tuning, input.random)
    }
    return unchanged(state)
  }
}
