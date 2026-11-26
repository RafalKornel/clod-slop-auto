/** Rules: motivation, whip, tokens, progress, shop. Pure: imports only `core`. */
export { createGameSystem } from './game-system'
export { DEFAULT_GAME_TUNING } from './tuning'
export type { GameTuning } from './tuning'
export { applyOfficeLevel } from './office-levels'
export type { OfficeLevelLayout, OfficeLevels, SpotPlace } from './office-levels'
export { officeUpgradePrice, withOfficeOffer } from './office-offer'
export { aimAngle } from './whip'
export { tokensForHit } from './clod-hit'
