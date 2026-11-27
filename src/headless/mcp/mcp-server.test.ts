import { describe, expect, it } from 'vitest'
import { memorySink, testGame } from '../testing'
import { handleMcpMessage } from './mcp-server'
import { TOOLS } from './tools'

const request = (method: string, params: object = {}) => ({ jsonrpc: '2.0', id: 1, method, params })

describe('handleMcpMessage', () => {
  it('lists the tools and ignores notifications', () => {
    const game = testGame()
    expect(handleMcpMessage(game, { jsonrpc: '2.0', method: 'notifications/initialized' })).toEqual({
      kind: 'none',
    })
    const reply = handleMcpMessage(game, request('tools/list'))
    expect(reply).toMatchObject({ message: { result: { tools: TOOLS.map(({ name }) => ({ name })) } } })
  })

  it('plays a tool call and saves feedback', () => {
    const sink = memorySink()
    const game = testGame(sink)
    const wait = handleMcpMessage(game, request('tools/call', { name: 'wait', arguments: { seconds: 1 } }))
    expect(wait).toMatchObject({ message: { result: { isError: false } } })
    handleMcpMessage(game, request('tools/call', { name: 'report_feedback', arguments: { text: 'fun' } }))
    expect(sink.lines.feedback).toEqual([{ run: 1, t: 1, text: 'fun' }])
  })

  it('answers a bad call with a tool error, and gives no cheats', () => {
    const game = testGame()
    for (const params of [{ name: 'buy', arguments: { item: 'moon' } }, { name: 'action' }]) {
      expect(handleMcpMessage(game, request('tools/call', params))).toMatchObject({
        message: { result: { isError: true } },
      })
    }
  })
})
