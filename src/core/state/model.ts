/** The size of model a subagent is, smallest first. */
export type ModelKind = 'haiku' | 'sonnet' | 'opus' | 'fable'

export const MODEL_ORDER = ['haiku', 'sonnet', 'opus', 'fable'] as const satisfies readonly ModelKind[]
