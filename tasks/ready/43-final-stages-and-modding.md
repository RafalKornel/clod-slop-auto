# 43: Final stages: rename Master Race, add a modding stage

Status and dependencies: [`TODO.md`](../../TODO.md).

## Idea (user's words, condensed)

- Rename stage 5 "Master Race" to a plainer name, such as "Quality" or "Native PC".
- Add a last stage after it about modding and improving the port.
- Modding sub-goals, as the user listed them:
  - Replace Lucia with Mandy.
  - De-cuck Json.
  - Remove "woke" content.
  - Remove multiplayer.

## Module

`design` first (`GAME_DESIGN.md` section 5 stage table and win condition, section 5 milestones). Then `ui` (the TV stage list, section 9) and `game` (stage progression) once the design is settled.

## Open

1. Final name for stage 5: "Quality", "Native PC" or another.
   - Milestone wording: the "DLSSish" milestone (`GAME_DESIGN.md` section 5 table, and the `dlss-ish` label "DLSS-ish upscaling" in `src/core/milestones.ts`) becomes plain "upscaling".
2. What the modding stage is in play: a new stage with its own milestones, a post-win mode, or an unlock after the win? The current win condition is 4K 120 FPS with ray tracing and AI upscaling (section 5).
3. Does each sub-goal count as one milestone, and how is it shown on the TV?
4. Names: "Mandy" is a fan joke (`INSIDE_JOKES.md`). Check the rule "no real names, likenesses or leaked material" (`CLAUDE.md`, `GAME_DESIGN.md` section 1). Lucia and Json are names from leaked material, so confirm they are parody names and that the stage text does not reuse them.
5. Does the modding stage change the game's tone or content (removing content as a goal), or is it only a joke with no mechanics?
