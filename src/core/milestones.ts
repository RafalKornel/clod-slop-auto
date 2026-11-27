import { STAGE_ORDER } from './stages'
import type { PortProgress, StageId } from './state/progress'

export type MilestoneId =
  // Stage 1: it boots
  | 'recompile-runtime'
  | 'black-screen'
  | 'first-crash-log'
  | 'boot-menu'
  // Stage 2: it runs
  | 'load-scene'
  | 'player-model'
  | 'physics-simulation'
  | 'game-loop'
  // Stage 3: it renders
  | 'translate-shaders'
  | 'textures'
  | 'lighting'
  | 'fix-visual-glitches'
  // Stage 4: it performs
  | 'fps-15'
  | 'fps-30'
  | 'fps-60'
  | 'kill-stutter'
  // Stage 5: native PC
  | 'resolution-4k'
  | 'fps-120'
  | 'ray-tracing'
  | 'dlss-ish'
  // Stage 6: modding
  | 'mod-mandy'
  | 'mod-jayson'
  | 'mod-woke'
  | 'mod-multiplayer'

export type Milestone = {
  readonly id: MilestoneId
  readonly label: string
  /** Stage completion at which this milestone is reached. */
  readonly reachedAt: number
}

/** Milestones of each stage, ordered by `reachedAt`. The last one is at 1. */
export const STAGE_MILESTONES: Readonly<Record<StageId, readonly Milestone[]>> =
  {
    'it-boots': [
      { id: 'recompile-runtime', label: 'Recompile runtime', reachedAt: 0.25 },
      { id: 'black-screen', label: 'Black screen', reachedAt: 0.5 },
      { id: 'first-crash-log', label: 'First crash log', reachedAt: 0.75 },
      { id: 'boot-menu', label: 'Boot menu', reachedAt: 1 },
    ],
    'it-runs': [
      { id: 'load-scene', label: 'Load a scene', reachedAt: 0.25 },
      { id: 'player-model', label: 'Player model', reachedAt: 0.5 },
      {
        id: 'physics-simulation',
        label: 'Physics simulation',
        reachedAt: 0.75,
      },
      { id: 'game-loop', label: 'Game loop', reachedAt: 1 },
    ],
    'it-renders': [
      { id: 'translate-shaders', label: 'Translate shaders', reachedAt: 0.25 },
      { id: 'textures', label: 'Textures', reachedAt: 0.5 },
      { id: 'lighting', label: 'Lighting', reachedAt: 0.75 },
      {
        id: 'fix-visual-glitches',
        label: 'Fix visual glitches',
        reachedAt: 1,
      },
    ],
    'it-performs': [
      { id: 'fps-15', label: '15 FPS', reachedAt: 0.25 },
      { id: 'fps-30', label: '30 FPS', reachedAt: 0.5 },
      { id: 'fps-60', label: '60 FPS', reachedAt: 0.75 },
      { id: 'kill-stutter', label: 'Kill stutter', reachedAt: 1 },
    ],
    'native-pc': [
      { id: 'resolution-4k', label: '4K', reachedAt: 0.25 },
      { id: 'fps-120', label: '120 FPS', reachedAt: 0.5 },
      { id: 'ray-tracing', label: 'Ray tracing', reachedAt: 0.75 },
      { id: 'dlss-ish', label: 'Upscaling', reachedAt: 1 },
    ],
    modding: [
      { id: 'mod-mandy', label: 'Replace Lucy with Mandy', reachedAt: 0.25 },
      { id: 'mod-jayson', label: 'De-cuck Jayson', reachedAt: 0.5 },
      { id: 'mod-woke', label: "Remove 'woke' content", reachedAt: 0.75 },
      { id: 'mod-multiplayer', label: 'Multiplayer mod', reachedAt: 1 },
    ],
  }

export type NextMilestone =
  | { readonly kind: 'pending'; readonly milestone: Milestone }
  | { readonly kind: 'all-reached' }

/** The milestone currently being worked towards. */
export function nextMilestone(
  stage: StageId,
  completion: number,
): NextMilestone {
  for (const milestone of STAGE_MILESTONES[stage]) {
    if (completion < milestone.reachedAt) {
      return { kind: 'pending', milestone }
    }
  }
  return { kind: 'all-reached' }
}

/**
 * How many milestones are reached, over all stages: every milestone of the
 * completed stages plus those reached in the current stage.
 */
export function reachedMilestoneCount(progress: PortProgress): number {
  let count = 0
  for (const stage of STAGE_ORDER) {
    const milestones = STAGE_MILESTONES[stage]
    if (progress.completedStages.includes(stage)) {
      count += milestones.length
    } else if (progress.stage === stage) {
      count += milestones.filter((milestone) => progress.completion >= milestone.reachedAt).length
    }
  }
  return count
}
