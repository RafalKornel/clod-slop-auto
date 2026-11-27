import { MAX_ORDER_SECONDS } from '../protocol/decode-command'

/** One tool the player agent can call, and the command it turns into. */
export type ToolDefinition = {
  readonly name: string
  readonly commandKind: 'observe' | 'wait' | 'walk' | 'whip' | 'buy' | 'feedback'
  readonly description: string
  readonly inputSchema: object
}

const secondsSchema = {
  type: 'number',
  minimum: 0.1,
  maximum: MAX_ORDER_SECONDS,
  description: 'Game seconds to spend at most (default 5).',
}

function schema(properties: object, required: readonly string[] = []): object {
  return { type: 'object', properties, required, additionalProperties: false }
}

/** The player's tools. Raw input, snapshots, reseeding and debug cheats are left out on purpose. */
export const TOOLS: readonly ToolDefinition[] = [
  {
    name: 'observe',
    commandKind: 'observe',
    description: 'Look at the office: tokens, progress, prices, Clods, enemies. Takes no game time.',
    inputSchema: schema({}),
  },
  {
    name: 'wait',
    commandKind: 'wait',
    description:
      'Stand still while Clods work. Stops early when a Clod starts fleeing, an enemy appears or a stage completes (unless interrupt is false), or once you hold untilTokens.',
    inputSchema: schema({
      seconds: secondsSchema,
      untilTokens: { type: 'number', description: 'Stop once you hold this many tokens.' },
      interrupt: { type: 'boolean' },
    }),
  },
  {
    name: 'walk_to',
    commandKind: 'walk',
    description: 'Walk to something and stop next to it.',
    inputSchema: schema(
      {
        target: {
          type: 'string',
          description: 'A clod, enemy, desk or spot id, or "maestro-desk", "drum-kit" or "tv".',
        },
      },
      ['target'],
    ),
  },
  {
    name: 'whip',
    commandKind: 'whip',
    description:
      'Whip a Clod or enemy (walking into reach and following it), or "here" to whip without moving. Keeps whipping for the given seconds. The whip itself turns to an enemy in reach first, otherwise to the least motivated Clod in reach, and one swing may hit several.',
    inputSchema: schema({
      target: { type: 'string', description: 'A clod or enemy id, or "here" (default).' },
      seconds: secondsSchema,
      style: {
        type: 'string',
        enum: ['lash', 'spin', 'long-spin'],
        description: 'spin needs whip level 2, long-spin needs level 4. Default lash.',
      },
      untilFull: { type: 'boolean', description: 'Stop once the targeted Clod is fully motivated.' },
    }),
  },
  {
    name: 'buy',
    commandKind: 'buy',
    description:
      'Walk to the right place and buy one thing. "clod": target an empty desk id. "desk": target an open spot id. "tier": target a clod id to upgrade its subscription. "office" and "whip": no target.',
    inputSchema: schema(
      {
        item: { type: 'string', enum: ['clod', 'desk', 'tier', 'office', 'whip'] },
        target: { type: 'string' },
      },
      ['item'],
    ),
  },
  {
    name: 'report_feedback',
    commandKind: 'feedback',
    description:
      'Save your feedback as a playtester, in Markdown. Call it when something stands out, and once at the end with your full report.',
    inputSchema: schema({ text: { type: 'string' } }, ['text']),
  },
]
