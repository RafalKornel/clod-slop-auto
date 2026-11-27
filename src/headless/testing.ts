/** Builders for tests only. */
import { createOfficeScene } from '../scenes'
import { createHeadlessGame } from './headless-game'
import type { HeadlessGame } from './headless-game'
import type { LogStream, RunSink } from './logging/run-sink'
import type { TimeLimit } from './session/session'

export type MemorySink = RunSink & {
  readonly lines: Record<LogStream, object[]>
  readonly summaries: object[]
}

export function memorySink(): MemorySink {
  const lines: Record<LogStream, object[]> = { actions: [], events: [], samples: [], feedback: [] }
  const summaries: object[] = []
  return {
    lines,
    summaries,
    append: (stream, records) => {
      lines[stream].push(...records)
    },
    summary: (record) => {
      summaries.push(record)
    },
  }
}

export function testGame(
  sink: RunSink = memorySink(),
  limit: TimeLimit = { kind: 'unlimited' },
  seed = 7,
): HeadlessGame {
  return createHeadlessGame({ createScene: createOfficeScene, seed, limit, sink, now: () => 'now' })
}
