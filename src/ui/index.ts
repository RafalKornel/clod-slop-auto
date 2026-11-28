/**
 * React HUD: port progress box in the top-left corner, status box (tokens and
 * progress), interaction panel and Claude panel in a top-right column, and the TV panel.
 */
export { Hud } from './Hud'
export type { HudProps } from './Hud'
export { derivePrompt } from './prompt-model'
export type { ActionRow, OfficeRow, PromptView } from './prompt-model'
export { deriveTv } from './tv-model'
export type { MilestoneRow, StageRow, TvView } from './tv-model'
