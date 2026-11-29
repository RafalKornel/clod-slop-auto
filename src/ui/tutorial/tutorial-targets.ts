import type { TutorialStepId } from '../../core'

/** A thing in the office: the lesson's own subject, or a fixed spot. */
export type WorldTarget = 'subject' | 'tv' | 'jayson' | 'drum-kit' | 'empty-desk'

/** A part of the HUD, found by its `data-tutorial` attribute. */
export type HudTarget = 'claude-panel' | 'tokens' | 'progress' | 'prompt'

export type Target = WorldTarget | HudTarget

export const HUD_TARGETS: readonly HudTarget[] = ['claude-panel', 'tokens', 'progress', 'prompt']

export function isHudTarget(target: Target): target is HudTarget {
  return HUD_TARGETS.some((hud) => hud === target)
}

/**
 * What each card keeps lit beside the player. The arrow and the card go by the first one that is
 * there.
 */
export const TUTORIAL_TARGETS: Readonly<Record<TutorialStepId, readonly Target[]>> = {
  'welcome-you': [],
  'welcome-walk': ['subject'],
  'welcome-clod': ['subject'],
  'welcome-whip': ['subject'],
  'welcome-tokens': ['tokens', 'subject'],
  'welcome-income': ['tokens'],
  'welcome-faces': ['claude-panel'],
  'welcome-motivation': ['claude-panel'],
  'welcome-nearest': ['claude-panel', 'subject'],
  'welcome-tier': ['claude-panel'],
  'welcome-progress': ['progress'],
  'welcome-stage': ['progress'],
  'critical-hits': ['subject'],
  'tv-visit': ['tv'],
  'rotate-clods': ['subject', 'claude-panel'],
  'flee-ran': ['subject'],
  'flee-face': ['claude-panel', 'subject'],
  'flee-whip': ['subject'],
  'flee-returning': ['subject', 'claude-panel'],
  'troll-arrived': ['subject'],
  'troll-attack': ['subject', 'claude-panel'],
  'troll-health': ['subject'],
  'troll-whip': ['subject'],
  'dmca-arrived': ['subject', 'tv'],
  'dmca-steal': ['progress', 'subject', 'tv'],
  'dmca-whip': ['subject'],
  'frenzy-start': ['subject'],
  'frenzy-face': ['subject', 'claude-panel'],
  'subagent-spawned': ['subject'],
  'subagent-whip': ['subject'],
  'enemy-down-paid': ['subject', 'tokens'],
  'repel-pushed': [],
  'backhand-try': [],
  'charge-intro': [],
  'charge-try': [],
  'overcharge-try': [],
  'auto-attack-intro': [],
  'office-afford': ['tokens'],
  'office-jayson': ['jayson'],
  'office-buy': ['jayson', 'prompt'],
  'office-new-desk': ['empty-desk'],
  'upgrade-clod-afford': ['subject', 'tokens'],
  'upgrade-clod-buy': ['subject', 'prompt'],
  'upgrade-clod-done': ['claude-panel', 'subject'],
  'buy-clod-desk': ['subject', 'tokens'],
  'buy-clod-buy': ['subject', 'prompt'],
  'buy-clod-done': ['claude-panel', 'subject'],
  'whip-upgrade-afford': ['drum-kit', 'tokens'],
  'whip-upgrade-buy': ['drum-kit', 'prompt'],
  'tv-stages': ['prompt', 'tv'],
  'tv-milestones': ['prompt', 'tv'],
  'jayson-sells': ['prompt', 'jayson'],
  'drum-kit-sells': ['prompt', 'drum-kit'],
}
