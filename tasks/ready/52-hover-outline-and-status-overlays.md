# 52: Hover outline and status overlays

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Hover shows an outline, not a box.** Hovering over a Clod (or any other hoverable character) draws an outline around the character's shape. The yellow box is removed.
- **Damage is an overlay.** The damage state (a Clod being hit by a troll, the enemy hit flash) is drawn as a tint over the character's sprite, not as a separate frame or box.
- **Frenzy is an overlay.** The frenzy glow is drawn as an overlay over the sprite. It keeps the existing "boosted" reading from `ART_AUDIO.md` (shake plus tint or outline).
- Overlays and outlines follow the sprite's shape (alpha-based), so they do not draw a rectangle.

## Current state

The hover box is drawn by `rendering` (the yellow box). Damage and frenzy are drawn as separate effects today, and the frenzy Clod already glows gold (`GAME_DESIGN.md` section 9).

## Missing

- Outline colour and width for hover, and whether it changes per kind.
- Overlay colours and strength for damage and frenzy; they must stay readable together (a frenzied Clod that is also hovered or hit).

## Module

`rendering` only. No state changes.

## Done when

- Hovering a character draws an outline that follows its shape and no yellow box.
- Damage and frenzy draw as overlays on the sprite, and both can show at once.
- Tests in `rendering` cover which overlays and outline apply to a given state; the look is checked by hand.
