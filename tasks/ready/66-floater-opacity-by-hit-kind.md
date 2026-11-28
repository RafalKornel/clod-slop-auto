# 66: Floating text opacity: less for regular hits, more for critical hits

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Regular hits fainter.** The floating numbers of a regular (non-critical) hit are drawn more transparent than now.
- **Critical hits stronger.** The floating numbers of a critical hit are drawn more opaque than now.

## Current state

- Every floating number uses the same opacity: `LOOK.floaterOpacity` (0.7 in `src/rendering/palette.ts`), then fades out after a hold (`floaterAlpha` in `src/rendering/floater-commands.ts`).
- Critical numbers already differ in size and a trailing "!" (`floaterCriticalScale`). They have no opacity setting of their own.

## Missing

- Opacity values: regular hits (start around 0.4) and critical hits (start around 0.95; the cap is 1).
- Whether the fade-out timing stays the same for both kinds. Working assumption: yes.

## Module

`rendering` (`palette.ts` look values, `floater-commands.ts`).

## Done when

- A regular hit's floating number draws at the new regular opacity, then fades as before.
- A critical hit's floating number draws at the new critical opacity, then fades as before.
- Opacity values are in `LOOK` in `palette.ts`, not in the renderer.
- Tests in `rendering` (`floater-commands` tests) cover the alpha of a regular and a critical number.
