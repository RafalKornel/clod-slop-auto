import { parseArgs } from 'node:util'

export type Options = {
  readonly mode: 'jsonl' | 'mcp' | 'playtest'
  readonly seed: number
  /** Game minutes of a run. 0 means no limit. */
  readonly minutes: number
  /** The run's log directory. Empty means no logs (a playtest picks one). */
  readonly out: string
  readonly model: string
  /** Spending cap of the player agent, in US dollars. 0 means no cap. */
  readonly budgetUsd: number
}

function numberOption(name: string, value: string): number {
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed < 0) throw new Error(`--${name} must be a number, 0 or more`)
  return parsed
}

export function parseOptions(args: readonly string[]): Options {
  const { values, positionals } = parseArgs({
    args: [...args],
    allowPositionals: true,
    options: {
      seed: { type: 'string', default: '1' },
      minutes: { type: 'string', default: '' },
      out: { type: 'string', default: '' },
      model: { type: 'string', default: 'haiku' },
      'budget-usd': { type: 'string', default: '0' },
    },
  })
  const [mode = 'jsonl'] = positionals
  if (mode !== 'jsonl' && mode !== 'mcp' && mode !== 'playtest') {
    throw new Error('mode must be jsonl, mcp or playtest')
  }
  const seed = numberOption('seed', values.seed)
  if (!Number.isInteger(seed)) throw new Error('--seed must be a whole number')
  // Raw sessions run as long as they like; an agent's run is 15 minutes unless told otherwise.
  const unset = mode === 'jsonl' ? 0 : 15
  const minutes = values.minutes === '' ? unset : numberOption('minutes', values.minutes)
  if (mode === 'playtest' && minutes === 0) throw new Error('a playtest needs a time limit')
  return {
    mode,
    seed,
    minutes,
    out: values.out,
    model: values.model,
    budgetUsd: numberOption('budget-usd', values['budget-usd']),
  }
}
