/**
 * React HUD: one box in the top-right corner holding the Claude face icons, the tokens line, the
 * progress lines, the DMCA steal line (only while stealing) and the interaction panel; and the
 * TV panel. The HUD is boxed or plain (`HudStyle`), chosen in the debug menu.
 */
export { Hud } from './Hud'
export type { HudProps } from './Hud'
export type { HudStyle } from './hud-styles'
export { derivePrompt } from './prompt-model'
export type { ActionRow, OfficeRow, PromptView } from './prompt-model'
export { deriveTv } from './tv-model'
export type { MilestoneRow, StageRow, TvView } from './tv-model'
