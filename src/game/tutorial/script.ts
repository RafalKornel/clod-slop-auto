import type { EnemyKind, LessonId, TutorialStepId } from '../../core'

/** What moves the tutorial past a card: the player clicking on, or doing the thing. */
export type Goal =
  | { readonly kind: 'next' }
  | { readonly kind: 'walk-to-clod' }
  | { readonly kind: 'walk-to-tv' }
  | { readonly kind: 'whip-clod' }
  | { readonly kind: 'whip-subagent' }
  | { readonly kind: 'hit'; readonly enemyKind: EnemyKind }
  | { readonly kind: 'upgrade-office' }
  | { readonly kind: 'upgrade-clod' }
  | { readonly kind: 'buy-clod' }
  | { readonly kind: 'upgrade-whip' }
  | { readonly kind: 'backhand' }
  | { readonly kind: 'spin' }
  | { readonly kind: 'long-spin' }

/** Whether meeting the goal costs tokens. */
export function isPurchase(goal: Goal): boolean {
  return (
    goal.kind === 'upgrade-office' ||
    goal.kind === 'upgrade-clod' ||
    goal.kind === 'buy-clod' ||
    goal.kind === 'upgrade-whip'
  )
}

export type ScriptStep = {
  readonly id: TutorialStepId
  readonly goal: Goal
}

export type Script = readonly [ScriptStep, ...ScriptStep[]]

function explain(id: TutorialStepId): ScriptStep {
  return { id, goal: { kind: 'next' } }
}

function task(id: TutorialStepId, goal: Goal): ScriptStep {
  return { id, goal }
}

/** The cards of every lesson, in order. */
export const SCRIPTS: Readonly<Record<LessonId, Script>> = {
  welcome: [
    explain('welcome-you'),
    task('welcome-walk', { kind: 'walk-to-clod' }),
    explain('welcome-clod'),
    task('welcome-whip', { kind: 'whip-clod' }),
    explain('welcome-tokens'),
    explain('welcome-income'),
    explain('welcome-faces'),
    explain('welcome-motivation'),
    explain('welcome-nearest'),
    explain('welcome-tier'),
    explain('welcome-progress'),
    explain('welcome-stage'),
  ],
  flee: [
    explain('flee-ran'),
    explain('flee-face'),
    task('flee-whip', { kind: 'whip-clod' }),
  ],
  'flee-return': [explain('flee-returning')],
  troll: [
    explain('troll-arrived'),
    explain('troll-attack'),
    explain('troll-health'),
    task('troll-whip', { kind: 'hit', enemyKind: 'troll' }),
  ],
  dmca: [
    explain('dmca-arrived'),
    explain('dmca-steal'),
    task('dmca-whip', { kind: 'hit', enemyKind: 'dmca-agent' }),
  ],
  frenzy: [explain('frenzy-start'), explain('frenzy-face')],
  subagent: [explain('subagent-spawned'), task('subagent-whip', { kind: 'whip-subagent' })],
  'enemy-down': [explain('enemy-down-paid')],
  repel: [explain('repel-pushed')],
  rotate: [explain('rotate-clods')],
  backhand: [task('backhand-try', { kind: 'backhand' })],
  charge: [explain('charge-intro'), task('charge-try', { kind: 'spin' })],
  overcharge: [task('overcharge-try', { kind: 'long-spin' })],
  'auto-attack': [explain('auto-attack-intro')],
  critical: [explain('critical-hits')],
  'office-upgrade': [
    explain('office-afford'),
    explain('office-jayson'),
    task('office-buy', { kind: 'upgrade-office' }),
    explain('office-new-desk'),
  ],
  'upgrade-clod': [
    explain('upgrade-clod-afford'),
    task('upgrade-clod-buy', { kind: 'upgrade-clod' }),
    explain('upgrade-clod-done'),
  ],
  'buy-clod': [
    explain('buy-clod-desk'),
    task('buy-clod-buy', { kind: 'buy-clod' }),
    explain('buy-clod-done'),
  ],
  'whip-upgrade': [
    explain('whip-upgrade-afford'),
    task('whip-upgrade-buy', { kind: 'upgrade-whip' }),
  ],
  tv: [task('tv-visit', { kind: 'walk-to-tv' }), explain('tv-stages'), explain('tv-milestones')],
  jayson: [explain('jayson-sells')],
  'drum-kit': [explain('drum-kit-sells')],
}

/**
 * Lessons about something happening right now: they start at once, without the pause of play
 * that follows the lesson before.
 */
export const URGENT_LESSONS: readonly LessonId[] = [
  'flee-return',
  'troll',
  'dmca',
  'frenzy',
  'rotate',
  'enemy-down',
  'critical',
  'backhand',
  'charge',
  'overcharge',
  'auto-attack',
]
