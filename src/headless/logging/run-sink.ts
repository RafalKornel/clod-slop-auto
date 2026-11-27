/** The line logs of a run. Each record becomes one JSON line. */
export type LogStream = 'actions' | 'events' | 'samples' | 'feedback'

/** Where a run's log goes. Implemented with files in `node`, with arrays in tests. */
export type RunSink = {
  readonly append: (stream: LogStream, records: readonly object[]) => void
  /** Replaces the run's summary. */
  readonly summary: (record: object) => void
}

export const NO_SINK: RunSink = { append: () => {}, summary: () => {} }
