import { describe, expect, it } from 'vitest'
import { finish } from './headless-game'
import { handleLine } from './protocol/line-handler'
import type { HeadlessGame } from './headless-game'
import { memorySink, testGame } from './testing'

const SCRIPT = [
  '{"id":1,"kind":"action","action":{"kind":"debug","command":{"kind":"upgrade-office"}}}',
  '{"id":2,"kind":"action","action":{"kind":"debug","command":{"kind":"add-tokens","amount":40000}}}',
  '{"id":3,"kind":"step","count":1}',
  '{"id":4,"kind":"whip","target":"clod-1","seconds":10}',
  '{"id":5,"kind":"buy","item":"clod","target":"desk-2"}',
  '{"id":6,"kind":"buy","item":"office"}',
  '{"id":7,"kind":"wait","seconds":30,"interrupt":false}',
  '{"id":8,"kind":"action","action":{"kind":"interact"}}',
  '{"id":9,"kind":"step","count":3}',
  'garbage',
  '{"id":10,"kind":"quit"}',
]

type Line = {
  readonly kind: string
  readonly id?: number | null
  readonly data?: Record<string, unknown>
  readonly event?: { readonly kind: string }
}

function play(game: HeadlessGame, script: readonly string[]): string[] {
  return script.flatMap((line) => [...handleLine(game, line)].flatMap((output) => output.lines))
}

describe('a scripted session', () => {
  it('replies once per command and pushes important events', () => {
    const lines = play(testGame(), SCRIPT).map((line): Line => JSON.parse(line))
    const replies = lines.filter((line) => line.kind === 'reply')
    expect(replies.map((line) => line.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    expect(lines.filter((line) => line.kind === 'error')).toHaveLength(1)
    expect(replies[4]?.data).toMatchObject({ stop: { reason: 'completed' } })
    expect(replies[5]?.data).toMatchObject({ stop: { reason: 'rejected', detail: 'office-upgrade-locked' } })
    expect(replies[6]?.data).toMatchObject({ secondsPlayed: 30 })
    const kinds = lines.flatMap((line) => (line.event === undefined ? [] : [line.event.kind]))
    expect(kinds).toContain('clod-purchased')
    expect(kinds).toContain('enemy-appeared')
    expect(kinds).not.toContain('clod-income')
  })

  it('replays the same from the same seed, also after a reset', () => {
    const game = testGame()
    const first = play(game, SCRIPT)
    expect(play(testGame(), SCRIPT)).toEqual(first)
    play(game, ['{"id":0,"kind":"reset"}'])
    expect(play(game, SCRIPT)).toEqual(first)
  })

  it('logs every command, the events with prices, and samples', () => {
    const sink = memorySink()
    play(testGame(sink), SCRIPT)
    expect(sink.lines.actions).toHaveLength(10)
    expect(sink.lines.events).toContainEqual(
      expect.objectContaining({ price: 15_000, event: expect.objectContaining({ kind: 'clod-purchased' }) }),
    )
    expect(sink.lines.samples.length).toBeGreaterThan(5)
    expect(sink.summaries.at(-1)).toMatchObject({ seed: 7, status: 'running', actions: 10 })
  })
})

describe('the time limit', () => {
  it('stops the run exactly at the limit', () => {
    const game = testGame(memorySink(), { kind: 'limited', seconds: 2 })
    expect(finish(game.execute({ kind: 'run', seconds: 10 }))).toMatchObject({
      time: 2,
      status: 'time-up',
      stop: { reason: 'run-over' },
    })
    expect(finish(game.execute({ kind: 'run', seconds: 1 }))).toMatchObject({ secondsPlayed: 0 })
  })
})

describe('orders', () => {
  it('stops a wait once the tokens are held', () => {
    const reply = finish(testGame().execute({ kind: 'wait', seconds: 30, untilTokens: 3, interrupt: false }))
    expect(reply).toMatchObject({ stop: { reason: 'completed' }, tokens: 3 })
  })

  it('walks to Jayson, and no longer knows a Maestro desk', () => {
    const game = testGame()
    const walkTo = (id: string) => finish(game.execute({ kind: 'walk', target: { kind: 'id', id } }))
    expect(walkTo('jayson')).toMatchObject({ stop: { reason: 'completed' } })
    expect(walkTo('maestro-desk')).toMatchObject({ stop: { reason: 'unknown-target' } })
  })

  it('refuses a spin before it is unlocked, and an unknown target', () => {
    const game = testGame()
    const order = { kind: 'whip', seconds: 1, untilFull: false } as const
    expect(finish(game.execute({ ...order, style: 'spin', target: { kind: 'here' } }))).toMatchObject({
      stop: { reason: 'move-locked' },
    })
    expect(
      finish(game.execute({ ...order, style: 'lash', target: { kind: 'id', id: 'clod-99' } })),
    ).toMatchObject({ stop: { reason: 'unknown-target' } })
  })
})
