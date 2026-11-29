import { useCallback, useEffect, useRef } from 'react'
import type { ActionSink, TutorialStepId } from '../../core'

const MIN_CARD_MILLISECONDS = 400

/** Moves on from the explaining card that is up. Does nothing while `step` is null. */
export function useTutorialNext(step: TutorialStepId | null, dispatch: ActionSink): () => void {
  const shownAt = useRef(Number.POSITIVE_INFINITY)
  useEffect(() => {
    shownAt.current = performance.now()
  }, [step])
  return useCallback(() => {
    if (step === null) return
    // A press meant for the shop, still coming as the card appears, does not skip it.
    if (performance.now() - shownAt.current < MIN_CARD_MILLISECONDS) return
    dispatch({ kind: 'tutorial', command: { kind: 'next', step } })
  }, [dispatch, step])
}
