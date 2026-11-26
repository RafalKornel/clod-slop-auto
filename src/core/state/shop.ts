import type { UpgradableTier } from './tier'

/** What the Maestro's desk offers for the next whip upgrade. */
export type WhipUpgradeOffer =
  | { readonly kind: 'available'; readonly price: number }
  /** The whip is at the highest level it can reach. */
  | { readonly kind: 'max-level' }

/** What the Maestro's desk offers for the next office upgrade. */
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
  /** The next whip upgrade, bought at the Maestro's desk. */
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
  /** The next whip upgrade, bought at the Maestro's desk. */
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

  /** This shop with the price of one more Clod set to `price`. */
  withClodPrice(price: number): Shop {
    return this.with({ clodPrice: price })
  }

  /** This shop with the price of one more desk set to `price`. */
  withDeskPrice(price: number): Shop {
    return this.with({ deskPrice: price })
  }

  /**
   * This shop with the price of upgrading out of `tier` set to `price`. The other tiers are
   * unchanged.
   */
  withTierUpgradePrice(tier: UpgradableTier, price: number): Shop {
    return this.with({ tierUpgradePrices: { ...this.tierUpgradePrices, [tier]: price } })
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
