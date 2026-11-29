import { useEffect, useState } from 'react'

const NOTICE_MILLISECONDS = 5500

/**
 * True for a few seconds after the number of finished phases goes up. Phases already finished
 * when the HUD appears are not announced.
 */
export function usePhaseNotice(completedCount: number): boolean {
  const [seen, setSeen] = useState({ count: completedCount, announcing: false })
  // Adjusting state during render: React re-runs the component at once.
  if (seen.count !== completedCount) {
    setSeen({ count: completedCount, announcing: completedCount > seen.count })
  }
  useEffect(() => {
    if (!seen.announcing) return
    const timer = window.setTimeout(() => {
      setSeen((current) => ({ ...current, announcing: false }))
    }, NOTICE_MILLISECONDS)
    return () => {
      window.clearTimeout(timer)
    }
  }, [seen.announcing, seen.count])
  return seen.announcing
}
