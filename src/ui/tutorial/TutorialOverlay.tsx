import { useCallback, useEffect, useRef } from 'react'
import type { ActionSink, StateReader, TutorialCard, WorldToScreen } from '../../core'
import { NumberBadge } from './NumberBadge'
import { TutorialArrow } from './TutorialArrow'
import { TutorialCardView } from './TutorialCardView'
import { TutorialDim } from './TutorialDim'
import { placeArrow, placeCard } from './overlay-geometry'
import { tutorialStyles } from './tutorial-styles'
import { useNextKey } from './use-next-key'
import { useOverlayLayout } from './use-overlay-layout'
import { numberAnchor } from './world-rects'

type Card = Extract<TutorialCard, { kind: 'step' }>

const MIN_CARD_MILLISECONDS = 400

function stop(event: { stopPropagation: () => void }): void {
  event.stopPropagation()
}

function stopMouseDown(event: { stopPropagation: () => void; preventDefault: () => void }): void {
  event.preventDefault()
  event.stopPropagation()
}

/**
 * The tutorial over the game: everything but the player and the card's targets is dimmed, an
 * arrow points at the first target and the card explains it. While a card explains, only E
 * moves on, and clicks never reach the game; while it asks the player to do something, clicks
 * pass through.
 */
export function TutorialOverlay({
  card,
  reader,
  dispatch,
  worldToScreen,
}: {
  readonly card: Card
  readonly reader: StateReader
  readonly dispatch: ActionSink
  readonly worldToScreen: WorldToScreen
}) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const layout = useOverlayLayout(rootRef, cardRef, card.id, reader, worldToScreen)
  const explains = card.mode === 'explain'
  const shownAt = useRef(Number.POSITIVE_INFINITY)
  useEffect(() => {
    shownAt.current = performance.now()
  }, [card.id])
  const next = useCallback(() => {
    // A press meant for the shop, still coming as the card appears, does not skip it.
    if (performance.now() - shownAt.current < MIN_CARD_MILLISECONDS) return
    dispatch({ kind: 'tutorial', command: { kind: 'next', step: card.id } })
  }, [dispatch, card.id])
  useNextKey(explains, next)

  // Nothing is placed until the first measurement.
  const measured = layout.viewport.width > 0
  const lit = [...layout.player, ...layout.targets.map((spot) => spot.rect)]
  const [primary] = layout.targets
  const position = placeCard({
    viewport: layout.viewport,
    card: layout.card,
    hudTarget: primary?.isHud === true ? [primary.rect] : [],
    lit,
  })
  return (
    <div
      ref={rootRef}
      style={{
        ...tutorialStyles.root,
        pointerEvents: explains ? 'auto' : 'none',
        visibility: measured ? 'visible' : 'hidden',
      }}
      onPointerDown={stop}
      onMouseDown={stopMouseDown}
      onClick={stop}
    >
      <TutorialDim lit={lit} />
      {card.subject.kind === 'number' ? (
        <NumberBadge at={worldToScreen(numberAnchor(card.subject.at))} subject={card.subject} />
      ) : null}
      {primary === undefined ? null : (
        <TutorialArrow place={placeArrow(primary.rect, primary.isHud, layout.viewport)} />
      )}
      <TutorialCardView card={card} position={position} cardRef={cardRef} />
    </div>
  )
}
