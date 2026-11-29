import type { TutorialStepId } from '../../core'
import type { ClaudeSlot } from '../claude-panel-model'

export type SampleSlot = Extract<ClaudeSlot, { kind: 'claude' }>

/** A Claude face shown on a card, with its meaning. */
export type Sample = { readonly label: string; readonly slot: SampleSlot }

function sample(label: string, changes: Partial<SampleSlot> = {}): Sample {
  return {
    label,
    slot: {
      kind: 'claude',
      id: 'clod-1',
      face: 'working',
      level: 1,
      motivation: 0.6,
      tone: 'regular',
      nearest: false,
      hurt: 0,
      ...changes,
    },
  }
}

const FLEEING = sample('Ran away', { face: 'fleeing', tone: 'running' })
const RETURNING = sample('Coming back', { face: 'returning' })
const ATTACKED = sample('Attacked', { face: 'being-attacked', hurt: 0.5 })

const NO_SAMPLES: readonly Sample[] = []

const SAMPLES: Readonly<Partial<Record<TutorialStepId, readonly Sample[]>>> = {
  'welcome-faces': [sample('Working'), ATTACKED, FLEEING, RETURNING],
  'welcome-motivation': [
    sample('Full', { motivation: 1 }),
    sample('Half', { motivation: 0.5 }),
    sample('Low', { motivation: 0.1 }),
  ],
  'welcome-nearest': [sample('In reach', { nearest: true }), sample('Not marked')],
  'welcome-tier': ['Free', 'Pro', 'Max', 'Ultra', 'Mythical', 'AGI'].map((plan, index) =>
    sample(plan, { level: index + 1 }),
  ),
  'flee-face': [FLEEING],
  'flee-returning': [RETURNING],
  'troll-attack': [ATTACKED],
  'frenzy-face': [sample('Frenzy', { face: 'frenzy', tone: 'frenzy', motivation: 1 })],
  'upgrade-clod-done': [sample('Pro', { level: 2 })],
}

export function samplesFor(step: TutorialStepId): readonly Sample[] {
  return SAMPLES[step] ?? NO_SAMPLES
}

/** Where a card shows its faces: beside the text, or in one row under it. */
export type SampleLayout = 'none' | 'beside' | 'row'

/** Cards that compare several faces keep them side by side under the text. */
const ROW_STEPS: readonly TutorialStepId[] = ['welcome-faces', 'welcome-motivation', 'welcome-tier']

export function sampleLayoutFor(step: TutorialStepId): SampleLayout {
  if (ROW_STEPS.includes(step)) return 'row'
  return samplesFor(step).length === 0 ? 'none' : 'beside'
}
