import type { Clod } from './clod'
import type { ClodId, EnemyId } from './ids'
import type { Enemy } from './enemy'
import type { Office } from './office'
import type { Player } from './player'
import type { PortProgress, ProgressTick } from './progress'
import type { Shop } from './shop'
import type { Subagent } from './subagent'
import type { TrollLevel } from './troll'
import type { Tutorial } from './tutorial'
import type { WhipLab } from './whip-lab'

/** What is still to come of a swarm's mix of troll levels. */
export type SwarmBag = {
  /** The office level whose mix this is. 0 before the first swarm. */
  readonly officeLevel: number
  /** One entry per troll still to come, in no particular order. */
  readonly remaining: readonly TrollLevel[]
}

export const EMPTY_SWARM_BAG: SwarmBag = { officeLevel: 0, remaining: [] }

export type TrollSchedule = {
  readonly secondsUntilNext: number
  readonly swarm: SwarmBag
}

export type DmcaSchedule = {
  readonly secondsUntilNext: number
}

/** The data of the game state. Build a `GameState` from it with `new GameState(data)`. */
export type GameStateData = {
  readonly office: Office
  readonly player: Player
  readonly clods: readonly Clod[]
  readonly enemies: readonly Enemy[]
  /** When the next troll is due to spawn. Only trolls are spawned on a timer for now. */
  readonly trollSchedule: TrollSchedule
  /** When the next DMCA agent is due to spawn. */
  readonly dmcaSchedule: DmcaSchedule
  /** Whole number, never negative. */
  readonly tokens: number
  /** Tokens earned but not yet paid out, from 0 up to (not including) 1. Steady income is paid in whole tokens as it completes. */
  readonly tokenRemainder: number
  readonly shop: Shop
  readonly progress: PortProgress
  /** The progress tick of the whole office. */
  readonly officeTick: ProgressTick
  /** Alive subagents, oldest first. */
  readonly subagents: readonly Subagent[]
  /** Whether a critical token hit on a subagent spawns another one. Switched from the debug menu. */
  readonly recursiveSubagents: boolean
  /** Whip feel switches for A/B testing (debug menu). Never change the rules. */
  readonly whipLab: WhipLab
  /** What the player has been taught and the card on screen. */
  readonly tutorial: Tutorial
  /** Number for the next new entity id. Increment when used. */
  readonly nextEntityNumber: number
}

/**
 * The whole game at one simulation step. Immutable: every change returns a new
 * `GameState`, and the ones that change nothing return the state they were called on.
 * Rules that need tuning, randomness or level data live in `game` and `physics`.
 */
export class GameState {
  readonly office: Office
  readonly player: Player
  readonly clods: readonly Clod[]
  readonly enemies: readonly Enemy[]
  /** When the next troll is due to spawn. Only trolls are spawned on a timer for now. */
  readonly trollSchedule: TrollSchedule
  /** When the next DMCA agent is due to spawn. */
  readonly dmcaSchedule: DmcaSchedule
  /** Whole number, never negative. */
  readonly tokens: number
  /** Tokens earned but not yet paid out, from 0 up to (not including) 1. Steady income is paid in whole tokens as it completes. */
  readonly tokenRemainder: number
  readonly shop: Shop
  readonly progress: PortProgress
  /** The progress tick of the whole office. */
  readonly officeTick: ProgressTick
  /** Alive subagents, oldest first. */
  readonly subagents: readonly Subagent[]
  /** Whether a critical token hit on a subagent spawns another one. Switched from the debug menu. */
  readonly recursiveSubagents: boolean
  /** Whip feel switches for A/B testing (debug menu). Never change the rules. */
  readonly whipLab: WhipLab
  /** What the player has been taught and the card on screen. */
  readonly tutorial: Tutorial
  /** Number for the next new entity id. Increment when used. */
  readonly nextEntityNumber: number

  constructor(data: GameStateData) {
    this.office = data.office
    this.player = data.player
    this.clods = data.clods
    this.enemies = data.enemies
    this.trollSchedule = data.trollSchedule
    this.dmcaSchedule = data.dmcaSchedule
    this.tokens = data.tokens
    this.tokenRemainder = data.tokenRemainder
    this.shop = data.shop
    this.progress = data.progress
    this.officeTick = data.officeTick
    this.subagents = data.subagents
    this.recursiveSubagents = data.recursiveSubagents
    this.whipLab = data.whipLab
    this.tutorial = data.tutorial
    this.nextEntityNumber = data.nextEntityNumber
  }

  /** The Clod with this id, or null if there is none. */
  clodById(id: ClodId): Clod | null {
    return this.clods.find((clod) => clod.id === id) ?? null
  }

  /** The enemy with this id, or null if it is not in the office. */
  enemyById(id: EnemyId): Enemy | null {
    return this.enemies.find((enemy) => enemy.id === id) ?? null
  }

  /** The ids of the Clods that an enemy already spams or walks to. Roaming enemies claim none. */
  claimedClodIds(): Set<ClodId> {
    const claimed = new Set<ClodId>()
    for (const enemy of this.enemies) {
      if (enemy.clodId !== null) claimed.add(enemy.clodId)
    }
    return claimed
  }

  /**
   * This state with the Clod that has `clod`'s id replaced by `clod`. The other Clods are
   * unchanged.
   */
  withClod(clod: Clod): GameState {
    return this.withClods(
      this.clods.map((candidate) => (candidate.id === clod.id ? clod : candidate)),
    )
  }

  /** This state with its Clods set to `clods`. */
  withClods(clods: readonly Clod[]): GameState {
    return this.with({ clods })
  }

  /** This state with `clod` added after the existing Clods. Consumes one entity number. */
  addClod(clod: Clod): GameState {
    return this.with({
      clods: [...this.clods, clod],
      nextEntityNumber: this.nextEntityNumber + 1,
    })
  }

  /**
   * This state with the enemy that has `enemy`'s id replaced by `enemy`. The other enemies are
   * unchanged.
   */
  withEnemy(enemy: Enemy): GameState {
    return this.withEnemies(
      this.enemies.map((candidate) => (candidate.id === enemy.id ? enemy : candidate)),
    )
  }

  /** This state with its enemies set to `enemies`. */
  withEnemies(enemies: readonly Enemy[]): GameState {
    return this.with({ enemies })
  }

  /** This state with `enemy` added after the existing enemies. Consumes one entity number. */
  addEnemy(enemy: Enemy): GameState {
    return this.with({
      enemies: [...this.enemies, enemy],
      nextEntityNumber: this.nextEntityNumber + 1,
    })
  }

  /** This state without the enemy `enemyId`. Clods are not changed here. */
  withoutEnemy(enemyId: EnemyId): GameState {
    return this.withEnemies(this.enemies.filter((enemy) => enemy.id !== enemyId))
  }

  /** The alive subagents of the Clod `clodId`. */
  subagentsOf(clodId: ClodId): readonly Subagent[] {
    return this.subagents.filter((subagent) => subagent.ownerId === clodId)
  }

  /** This state with its subagents set to `subagents`. */
  withSubagents(subagents: readonly Subagent[]): GameState {
    return this.with({ subagents })
  }

  /** This state with `subagent` added after the existing ones. Consumes one entity number. */
  addSubagent(subagent: Subagent): GameState {
    return this.with({
      subagents: [...this.subagents, subagent],
      nextEntityNumber: this.nextEntityNumber + 1,
    })
  }

  /** This state with recursive spawning switched on or off. */
  withRecursiveSubagents(recursiveSubagents: boolean): GameState {
    return this.with({ recursiveSubagents })
  }

  /** This state with the whip feel switches set to `whipLab`. */
  withWhipLab(whipLab: WhipLab): GameState {
    return this.with({ whipLab })
  }

  /** This state with the tutorial set to `tutorial`. */
  withTutorial(tutorial: Tutorial): GameState {
    return this.with({ tutorial })
  }

  /** This state with `price` tokens paid. The caller checks there are enough. */
  pay(price: number): GameState {
    return this.with({ tokens: this.tokens - price })
  }

  /** This state with `amount` tokens earned. */
  earn(amount: number): GameState {
    return this.with({ tokens: this.tokens + amount })
  }

  /** This state with its token remainder set to `tokenRemainder`. The caller keeps it in range. */
  withTokenRemainder(tokenRemainder: number): GameState {
    return this.with({ tokenRemainder })
  }

  /** This state with `count` entity numbers used up by new entities (desks, spots). */
  consumeEntityNumbers(count: number): GameState {
    return this.with({ nextEntityNumber: this.nextEntityNumber + count })
  }

  /** This state with the player set to `player`. */
  withPlayer(player: Player): GameState {
    return this.with({ player })
  }

  /** This state with the office set to `office`. */
  withOffice(office: Office): GameState {
    return this.with({ office })
  }

  /** This state with the shop set to `shop`. */
  withShop(shop: Shop): GameState {
    return this.with({ shop })
  }

  /** This state with the port progress set to `progress`. */
  withProgress(progress: PortProgress): GameState {
    return this.with({ progress })
  }

  /** This state with the office progress tick set to `officeTick`. */
  withOfficeTick(officeTick: ProgressTick): GameState {
    return this.with({ officeTick })
  }

  /** This state with the troll schedule set to `schedule`. */
  withTrollSchedule(schedule: TrollSchedule): GameState {
    return this.with({ trollSchedule: schedule })
  }

  /** This state with the DMCA schedule set to `schedule`. */
  withDmcaSchedule(schedule: DmcaSchedule): GameState {
    return this.with({ dmcaSchedule: schedule })
  }

  private with(changes: Partial<GameStateData>): GameState {
    return new GameState({
      office: this.office,
      player: this.player,
      clods: this.clods,
      enemies: this.enemies,
      trollSchedule: this.trollSchedule,
      dmcaSchedule: this.dmcaSchedule,
      tokens: this.tokens,
      tokenRemainder: this.tokenRemainder,
      shop: this.shop,
      progress: this.progress,
      officeTick: this.officeTick,
      subagents: this.subagents,
      recursiveSubagents: this.recursiveSubagents,
      whipLab: this.whipLab,
      tutorial: this.tutorial,
      nextEntityNumber: this.nextEntityNumber,
      ...changes,
    })
  }
}
