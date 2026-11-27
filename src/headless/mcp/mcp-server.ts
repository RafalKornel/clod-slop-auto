import { finish } from '../headless-game'
import type { HeadlessGame } from '../headless-game'
import { decodeCommand } from '../protocol/decode-command'
import { DecodeError, isObject } from '../protocol/fields'
import { TOOLS } from './tools'

export const SERVER_NAME = 'port-studio'
const FALLBACK_PROTOCOL = '2025-06-18'
const METHOD_NOT_FOUND = -32601
const INVALID_PARAMS = -32602

export type McpReply =
  | { readonly kind: 'none' }
  | { readonly kind: 'send'; readonly message: object }

function result(id: unknown, value: object): McpReply {
  return { kind: 'send', message: { jsonrpc: '2.0', id, result: value } }
}

function failure(id: unknown, code: number, message: string): McpReply {
  return { kind: 'send', message: { jsonrpc: '2.0', id, error: { code, message } } }
}

function content(value: unknown, isError: boolean): object {
  return { content: [{ type: 'text', text: JSON.stringify(value) }], isError }
}

/** Runs one tool call. A command that takes game time also returns what the office looks like after. */
function callTool(game: HeadlessGame, name: string, args: unknown): object {
  const tool = TOOLS.find((candidate) => candidate.name === name)
  if (tool === undefined) return content({ error: 'unknown tool' }, true)
  try {
    const command = decodeCommand({ ...(isObject(args) ? args : {}), kind: tool.commandKind })
    const data = finish(game.execute(command))
    if (command.kind === 'observe' || command.kind === 'feedback') return content(data, false)
    return content({ ...data, office: game.observe() }, false)
  } catch (error) {
    if (!(error instanceof DecodeError)) throw error
    return content({ error: error.message }, true)
  }
}

/**
 * The Model Context Protocol over one parsed JSON-RPC message: only what a tool server needs
 * (initialize, ping, tools/list, tools/call), so no SDK dependency.
 */
export function handleMcpMessage(game: HeadlessGame, message: unknown): McpReply {
  // Notifications have no id and get no reply.
  if (!isObject(message) || !Object.hasOwn(message, 'id')) return { kind: 'none' }
  const id = message['id']
  const method = message['method']
  const given = message['params']
  const params = isObject(given) ? given : {}
  switch (method) {
    case 'initialize': {
      const asked = params['protocolVersion']
      return result(id, {
        protocolVersion: typeof asked === 'string' ? asked : FALLBACK_PROTOCOL,
        capabilities: { tools: {} },
        serverInfo: { name: SERVER_NAME, version: '1.0.0' },
      })
    }
    case 'ping':
      return result(id, {})
    case 'tools/list':
      return result(id, {
        tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })),
      })
    case 'tools/call': {
      const name = params['name']
      return typeof name === 'string'
        ? result(id, callTool(game, name, params['arguments']))
        : failure(id, INVALID_PARAMS, 'missing tool name')
    }
    default:
      return failure(id, METHOD_NOT_FOUND, 'method not found')
  }
}
