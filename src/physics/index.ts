/** Movement, collisions and paths around walls. Pure: imports only `core`. */
export { createPhysicsSystem } from './physics-system'
export { findRoute, routeTo } from './route'
export type { Blockers } from './nav-cache'
export { DEFAULT_PHYSICS_TUNING } from './tuning'
export type { PhysicsTuning } from './tuning'
