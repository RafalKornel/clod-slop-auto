import type { StageId } from './progress'
import type { UpgradableTier } from './tier'
import type { WhipMove } from './whip'

/** What the drum kit offers for the next whip upgrade. */
export type WhipUpgradeOffer =
  /** The next level opens once `stage` is finished. */
  | { readonly kind: 'locked'; readonly stage: StageId }
  /** `unlocks` are the moves the next level adds, empty when it only improves the stats. */
  | { readonly kind: 'available'; readonly price: number; readonly unlocks: readonly WhipMove[] }
  /** The whip is at the highest level it can reach. */
  | { readonly kind: 'max-level' }

/** What Jayson offers for the next office upgrade. */
export type OfficeUpgradeOffer =
  /** The current stage is not finished yet, so there is nothing to buy. */
  | { readonly kind: 'locked' }
  | { readonly kind: 'available'; readonly price: number }
  /** The office is at the highest level it can reach. */
  | { readonly kind: 'max-level' }

/** The data of the shop. Build a `Shop` from it with `new Shop(data)`. */
export type ShopData = {
  /** One more Clod at an empty desk. */
  readonly clodPrice: number
  /** One more desk at an empty desk spot. */
  readonly deskPrice: number
  /** Price to move a Clod from the given tier to the next one. */
  readonly tierUpgradePrices: Readonly<Record<UpgradableTier, number>>
  readonly officeUpgrade: OfficeUpgradeOffer
  /** The next whip upgrade, bought at the drum kit. */
  readonly whipUpgrade: WhipUpgradeOffer
  /**
   * Highest office level the player may buy so far. Completing a stage raises
   * it by one. The upgrade is available while `office.level` is below it.
   */
  readonly unlockedOfficeLevel: number
}

/**
 * Current prices in tokens, written by `game` (which owns the numbers) so `ui`
 * can show them without knowing the rules. Immutable: every change returns a new `Shop`.
 */
export class Shop {
  /** One more Clod at an empty desk. */
  readonly clodPrice: number
  /** One more desk at an empty desk spot. */
  readonly deskPrice: number
  /** Price to move a Clod from the given tier to the next one. */
  readonly tierUpgradePrices: Readonly<Record<UpgradableTier, number>>
  readonly officeUpgrade: OfficeUpgradeOffer
  /** The next whip upgrade, bought at the drum kit. */
  readonly whipUpgrade: WhipUpgradeOffer
  /**
   * Highest office level the player may buy so far. Completing a stage raises
   * it by one. The upgrade is available while `office.level` is below it.
   */
  readonly unlockedOfficeLevel: number

  constructor(data: ShopData) {
    this.clodPrice = data.clodPrice
    this.deskPrice = data.deskPrice
    this.tierUpgradePrices = data.tierUpgradePrices
    this.officeUpgrade = data.officeUpgrade
    this.whipUpgrade = data.whipUpgrade
    this.unlockedOfficeLevel = data.unlockedOfficeLevel
  }

  /** This shop with the Clod price, desk price and tier upgrade prices set to `prices`. */
  withPrices(prices: Pick<ShopData, 'clodPrice' | 'deskPrice' | 'tierUpgradePrices'>): Shop {
    return this.with(prices)
  }

  /** This shop with the office upgrade offer set to `offer`. */
  withOfficeUpgrade(offer: OfficeUpgradeOffer): Shop {
    return this.with({ officeUpgrade: offer })
  }

  /** This shop with the whip upgrade offer set to `offer`. */
  withWhipUpgrade(offer: WhipUpgradeOffer): Shop {
    return this.with({ whipUpgrade: offer })
  }

  /** This shop with the highest buyable office level set to `level`. */
  withUnlockedOfficeLevel(level: number): Shop {
    return this.with({ unlockedOfficeLevel: level })
  }

  private with(changes: Partial<ShopData>): Shop {
    return new Shop({
      clodPrice: this.clodPrice,
      deskPrice: this.deskPrice,
      tierUpgradePrices: this.tierUpgradePrices,
      officeUpgrade: this.officeUpgrade,
      whipUpgrade: this.whipUpgrade,
      unlockedOfficeLevel: this.unlockedOfficeLevel,
      ...changes,
    })
  }
}
