# 46: Subagent visuals match the new Claude sprites

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Subagents use the new Claude sprites.** Haiku, Sonnet and Fable subagents are drawn with the same art style and frames as the new Claude (Clod) sprites, not the current subagent art.
- **Opus follows the same rule.** It currently reuses the seated Clod's `clod-working` frames. It gets its own sprite set in the new style, or the same set with a model-specific tint, so the four models stay easy to tell apart.
- **Size and growth stay.** Subagents still grow in size and detail by model, as section 13h of `GAME_DESIGN.md` describes.
- **Placeholder art only.** Pixel art drawn by AI and basic shapes, as `CLAUDE.md` requires.

## Current state

`src/assets/subagent-sprite-data.ts` holds the Haiku, Sonnet and Fable subagent sprites. Opus has no sprite there. The new Claude sprites live in `src/assets/art/clod.ts` (`CLOD_WORKING` and the other Clod frames). The subagent sprites are not drawn from them, so the two families look different.

## Assumption

"New Claude sprites" means the Clod art in `src/assets/art/clod.ts`. If the user meant another set, change this ticket before starting.

## Module

`assets` (`subagent-sprite-data.ts`, new art files under `art/`, animation entries in `animations.ts` and `sprite-data.ts`). No `core` change. The `rendering` code that draws subagents keeps its layout.

## Done when

- Haiku, Sonnet, Fable and Opus subagents render with the new Claude sprite style.
- Each model still has a distinct look and the size growth from section 13h is kept.
- `src/assets/sprites.test.ts` covers the new frames, and a test checks that every subagent model has a sprite.

## Decisions (2026-11-28, user)

- "New Claude sprites" is the Clod art in `art/clod.ts`. Each model (Haiku, Sonnet, Opus, Fable) gets its own design in that style.
