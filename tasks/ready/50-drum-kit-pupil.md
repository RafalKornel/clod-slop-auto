# 50: Pupil at the drum kit

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **A pupil sits at the drum kit.** A new figure, placed on the drum kit's seat, drumming like the mascots do at their desks. He is a parody of the pupil in *Whiplash*: the same look (pixel art), a different name, and the same joke (the strict teacher's student, drumming until it hurts).
- **He can be whipped.** A whip hit on him shows the normal hit feedback (white burst and hit sound) but no floating reward number.
- **No gameplay reward.** A hit on him gives no tokens, no motivation, no progress and no frenzy. He has no health bar and cannot be removed.
- **He is not an enemy.** He is not spammed, does not chase, and is not in `EnemyKind`.
- **Drum kit rules are unchanged.** The drum kit still blocks only the player (`Office.solidRects()`), and buying whip upgrades at the kit still works.

## Missing

- Name: **Andre** (chosen by the user). Note: it is a short form of "Andrew", the film character's first name. Keep it only if the user is happy with that closeness.
- Look: the same as the film's pupil, drawn as pixel art. Allowed by `CLAUDE.md` and `INSIDE_JOKES.md` (updated); the actor's name and likeness stay out.
- Voice or sound: an original line or drum sound, or none.

## Module

- `rendering`: the figure and its drumming animation, at the drum kit.
- `game`: the whip hit rule that gives no reward to this figure, in the same place the whip decides rewards.
- `core`: a new kind only if the hit needs it (ask before adding a shared type; `ARCHITECTURE.md` says shared contracts need their own ticket).

## Done when

- The pupil is drawn at the drum kit and drums while the office runs.
- A whip hit on him shows hit feedback and changes no tokens, motivation, progress or frenzy.
- Unit tests in `game` cover the no-reward rule.
