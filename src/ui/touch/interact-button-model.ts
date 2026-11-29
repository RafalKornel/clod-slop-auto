import type { OfficeRow, PromptView } from '../prompt-model'

/** What the on-screen button next to Whip is now. */
export type InteractButton =
  | { readonly kind: 'hidden' }
  /** `affordable` is false when the player lacks the tokens: the button shows, dimmed. */
  | { readonly kind: 'interact'; readonly affordable: boolean }
  /** Moves on from an explaining tutorial card. */
  | { readonly kind: 'next' }

/** The line of the interaction panel that can offer an action, or null for a panel without one. */
function offeringRow(prompt: PromptView): OfficeRow | null {
  switch (prompt.kind) {
    case 'action':
    case 'info':
    case 'locked':
      return prompt
    case 'jayson':
      return prompt.office
    case 'drum-kit':
      return prompt.whip
    case 'tv':
      return null
  }
}

/**
 * An explaining card makes it Next. Otherwise it shows only while the interaction panel offers an
 * action: nothing in range, the TV, a locked or a finished upgrade hide it.
 */
export function deriveInteractButton(
  prompt: PromptView | null,
  explaining: boolean,
): InteractButton {
  if (explaining) return { kind: 'next' }
  const row = prompt === null ? null : offeringRow(prompt)
  if (row === null || row.kind !== 'action') return { kind: 'hidden' }
  return { kind: 'interact', affordable: row.row.affordable }
}
