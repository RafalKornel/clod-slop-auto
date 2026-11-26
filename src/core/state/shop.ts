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

/**
 * Current prices in tokens, written by `game` (which owns the numbers) so `ui`
 * can show them without knowing the rules.
 */
export type Shop = {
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
