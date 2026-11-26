/** Wires modules together and owns their lifecycle. */
export { createActionQueue } from './action-queue'
export type { ActionQueue } from './action-queue'
export { createEngine } from './engine'
export type { Engine } from './engine'
export { createSimulation } from './simulation'
export type { Simulation, SimulationConfig, SimulationFrame } from './simulation'
export { createStateStore } from './state-store'
export type { StateStore } from './state-store'
