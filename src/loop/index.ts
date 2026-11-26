/** Fixed-timestep game loop. Pure: no DOM; the frame source is injected. */
export { createAccumulator } from './accumulator'
export type { Accumulator, AccumulatorConfig, AdvanceResult } from './accumulator'
export type { FrameHandle, FrameScheduler } from './frame-scheduler'
export { DEFAULT_LOOP_TUNING, createGameLoop } from './game-loop'
export type { GameLoop, LoopCallbacks, LoopConfig, LoopStatus, LoopTuning } from './game-loop'
