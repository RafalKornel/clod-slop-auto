# Port Studio

A 2D top-down parody game about porting a console game to PC. TypeScript, React, Vite.

## Read first

- `TODO.md`: tasks and handoff protocol. Follow it.
- `ARCHITECTURE.md`: module boundaries, TypeScript and testing rules.
- `GAME_DESIGN.md` and `ART_AUDIO.md`: what we are building.

## Open questions in tickets

- When you start work on a ticket in `tasks/`, first list every open question in it (unresolved decisions, TBD items, questions to the user) and ask them before you write code.
- Never assume the answer to an open question. Exceptions: the answer is obvious, the prompt already answers it, or the question no longer applies. In those cases, state the answer you are using.
- Wait for the answers before doing work that depends on them. Work that does not depend on them can go ahead.

## Numbered tickets

- When you start work on a numbered ticket, first own it: set its status to `in progress` in `TODO.md` and fill in the owner.
- When the user tells you to commit that work, close the ticket: remove its row from `TODO.md`, remove its ID from other tickets' dependencies, and delete its file in `tasks/`. Do this in the same commit.

## Non-negotiables

- Modular code, one responsibility per file.
- No `any`. No `undefined` in our own types unless an external library forces it, and then narrow it at the boundary.
- Game logic ships with tests.
- No real names, links, likenesses or leaked material in the game. Real people's names and likenesses are never used. A film character may be echoed by look (pixel art), but the game gives it its own name and an original voice.
- Placeholder art only (AI-drawn pixel art and basic shapes) until a style is chosen.
- **Worktrees live in `.claude/worktrees/`.** Always create them there (e.g. `git worktree add .claude/worktrees/<name> <branch>`), never as sibling folders of the repo.
- **Never install, update or remove dependencies.** No `npm install`, `npm add`, `npx` of packages not already installed, or edits to the dependency lists in `package.json`. The user installs everything. If a task needs a package, propose it (name, version, why, alternatives) in the handoff note, mark the task `blocked` if needed, and stop.

## Sandbox and auto mode

- Agents work under a sandbox and in auto mode. Commands run in a restricted environment, and some actions may need the user's approval.
- Prefer commands that do not need human attention.
- If no other command fits and the task is reasonable, run the command that will prompt the user.
- Never look for a workaround around the sandbox or a permission block. The sandbox is there for a reason.
- If the sandbox blocks the task, report the block and ask the user for instructions.
