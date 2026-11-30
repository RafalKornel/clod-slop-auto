# Clod Slop Auto: PC Port

![Clod Slop Auto: PC Port](public/logo.png)

A 2D top-down parody game about porting a console game to PC. You run a porting studio full of AI mascots (Clods) and keep them motivated with a whip while they vibe-code the port.

The player is a bald, furious music teacher. The Clods hammer their keyboards like drum students, and he cracks an actual whip. Whip the Clods with low motivation to restore it and earn tokens, buy upgrades (more Clods, better plans, a bigger office, a better whip), and fend off random events while the port advances.

The game is in active development. The art is placeholder (AI-drawn pixel art and basic shapes), and all names are parody names. Design notes are in `GAME_DESIGN.md`.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm test` | Run tests once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run typecheck` | Type check |
| `npm run lint` | Lint |
| `npm run headless` | Play over stdin and stdout, see `docs/HEADLESS.md` |
| `npm run playtest` | Let an agent play a headless run and log it, see `docs/HEADLESS.md` |
| `npm run check` | Type check, lint, tests and build. Must pass before a task is done |

## Deployment

A push to `master` runs `.github/workflows/deploy-pages.yml`: type check, lint, tests and build, then a deploy to GitHub Pages. It can also be started by hand from the Actions tab. In the repository settings, Pages → Source must be set to "GitHub Actions".

The workflow passes the site's base path to the build. Refer to files in `public/` through `import.meta.env.BASE_URL`, not with a leading `/`.

## Tech

TypeScript, React for the HUD and menus, Canvas 2D for the game, and Vite. The game logic is pure TypeScript with tests, so it runs without a browser.

## Docs

- `GAME_DESIGN.md`: the game
- `ART_AUDIO.md`: art and audio plans
- `ARCHITECTURE.md`: modules and code rules
- `TODO.md`: tasks and agent handoff
