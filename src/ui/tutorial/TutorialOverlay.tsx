import { useRef } from 'react'
import type { StateReader, TutorialCard, WorldToScreen } from '../../core'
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

function stop(event: { stopPropagation: () => void }): void {
  event.stopPropagation()
}

function stopMouseDown(event: { stopPropagation: () => void; preventDefault: () => void }): void {
  event.preventDefault()
  event.stopPropagation()
}

/**
 * The tutorial over the game: everything but the player and the card's targets is dimmed, an
 * arrow points at the first target and the card explains it. While a card explains, only E (on
 * touch, the Next button of the touch controls) moves on, and clicks never reach the game; while
 * it asks the player to do something, clicks pass through.
 */
export function TutorialOverlay({
  card,
  reader,
  worldToScreen,
  next,
  touch,
  bottomInset,
}: {
  readonly card: Card
  readonly reader: StateReader
  readonly worldToScreen: WorldToScreen
  /** Moves on from an explaining card. */
  readonly next: () => void
  /** Name the touch controls instead of keys. */
  readonly touch: boolean
  /** Px at the bottom the card stays out of. */
  readonly bottomInset: number
}) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const layout = useOverlayLayout(rootRef, cardRef, card.id, reader, worldToScreen)
  const explains = card.mode === 'explain'
  useNextKey(explains, next)

  // Nothing is placed until the first measurement.
  const measured = layout.viewport.width > 0
  const lit = [...layout.player, ...layout.targets.map((spot) => spot.rect)]
  const [primary] = layout.targets
  const position = placeCard({
    viewport: { ...layout.viewport, height: layout.viewport.height - bottomInset },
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
      <TutorialCardView card={card} position={position} cardRef={cardRef} touch={touch} />
    </div>
  )
}
