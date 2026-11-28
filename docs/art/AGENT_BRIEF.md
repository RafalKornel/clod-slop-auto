# Brief for art subagents (ticket #28 experiment)

You work in the git worktree `/home/nerqus/Work/fgr-game/.claude/worktrees/art-style`. Use absolute paths.

Setting: "Port Studio", a top-down parody game about a studio porting a console game to PC. The setting is a
Miami-style Florida beach town at sunset. The new map is a run-down tropical stilt-house apartment:
living room, galley kitchen, back deck (wooden, outdoors), bedroom, bathroom, and a concrete shed/carport
under the house. The tenant is "Jayson", a laid-back Florida guy (parody name; no real people, logos,
brands or text from any existing game).

Read first: `docs/art/STYLE_GUIDE.md` (look, sizes, palette, the exact file format) and
`src/assets/art/art-palette.ts`. For format examples see `src/assets/art/enemies.ts`.

Command rules (we run unattended in sandbox + auto mode; anything that triggers a permission prompt stalls the run):
- Read, search and edit files with the Read, Grep/Glob, Write and Edit tools, not shell `sed`, `awk`, `cat`, `head`,
  `tail` or `echo >`.
- Use Bash only for: `python3 <worktree>/tools/sprite_preview.py ...`, `python3 <worktree>/tmp/<your script>.py`,
  `magick ...` on files inside the worktree, `ls`, `mkdir -p` inside the worktree. Keep commands simple: no pipes into
  editors, no `cd` outside the worktree, no `rm -rf`, no heredocs that write files (use the Write tool).
- Never set `dangerouslyDisableSandbox`, never touch anything outside the worktree, never use the network.

Rules:
- Only create or edit the files your task names. Do not touch any other file.
- There is no Node in this environment: you cannot run npm, tsc, vitest or node. Write valid TypeScript by
  careful hand-checking. Python 3 (stdlib only) and ImageMagick `magick` are available.
- Stay inside the worktree. Temporary files go in `<worktree>/tmp/` (gitignored), never /tmp.
- Do not run git commands that write (no add/commit/stash).
- Every row of a sprite has the same length; only palette keys and `.` are used. Prefer writing the
  rows with a small Python helper script in `tmp/` that draws with shapes (rect, line, ellipse, outline
  pass) and prints the TypeScript, then paste or write its output into your file. Hand-touch details after.
- Check your work visually: `python3 tools/sprite_preview.py <file.ts> --out tmp/preview/<name> --scale 8`,
  then open the PNGs with the Read tool. Iterate at least twice: fix anything that does not read clearly at
  a glance, looks noisy, lacks outline, or breaks the top-down camera. Tiles: check a 3x3 repeat for seams.
- Final answer: a short list of the exports (name, size, frames, one-line description) and anything you
  were unsure about. Keep it under 200 words; no code in the answer.
