# Game Design: Port Studio (working title)

> Status: living draft, synced with `TODO.md` on 2026-11-27. `TODO.md` holds the newest ideas and the task status.
> Items marked 💡 are suggestions that are not yet confirmed.

## Decisions so far

- **2D top-down.**
- **Whipping drives the office:** keep mascots motivated, and fill a bar to trigger frenzy (section 13g).
- **No real names, no links, no leaked material.** Parody names and original art and audio only.
- **Easter eggs** will be collected over time (see section 8).
- **Adaptive drumming audio:** the office sounds like a band, and fleeing Clods break the rhythm (see section 3). A fun hook, not required for gameplay, so it is **not in the first playable**.
- **Engine: plain Canvas 2D**, React for HUD, our own loop and physics.
- **Art style is not decided.** The prototype uses placeholders: AI-drawn pixel art and basic shapes.

## Parody names 💡

| Role | Placeholder name |
|---|---|
| The game being ported | Grand Theft Port VI |
| Its publisher | Rockstone |
| AI mascots | Clods |
| Player character | The Maestro |
| Code hosting service | GitHut |
| AI upscaling feature | DLSSish |

## 1. Premise

A huge console game has just come out, and a console build has "fallen off a truck". An online community is racing to port it to PC: porting, rewriting and recompiling shaders and system runtime, mostly by vibe coding.

The game replicates that experience as a parody. You run a porting studio full of AI mascots, and you keep them motivated with a whip.

**The joke:** the player is a bald, furious music teacher. The mascots hammer their keyboards like drum students, and he cracks an actual whip.

**One-line pitch:** an office management arcade game where you whip AI agents into porting a console game to PC while the world tries to stop you.

**Direction:** Vampire Survivors chaos (enemies, hitting, floating numbers) combined with Overcooked-style errands (section 13f).

## 2. Perspective

2D top-down. The port progress shows up on an in-game monitor, where the visuals get better as you advance.

## 3. Core loop

1. Clods sit at desks and work. While at least one works, the port advances, faster the more tokens you hold (section 13i).
2. Each Clod has **motivation** that drains over time, shown on its Claude icon (section 9).
3. The player walks around and **whips** Clods with low motivation.
4. A useful whip restores motivation and earns **tokens**, the game's currency.
5. Tokens buy upgrades: more Clods, better plans, a bigger office, a better whip.
6. Random events interrupt the work.
7. Reach milestones, unlock the next stage, repeat.

### The office is a drum kit (after the first playable)

- Each working Clod adds a percussion layer.
- A motivated office sounds like a tight band. A fleeing Clod falls out of rhythm.
- The player can **hear** who needs whipping.
- 💡 Perfectly timed whips land on the beat and give a combo.
- 💡 A raid cuts the music to silence, then the siren.

### Whip rules

Built:

- The whip is a melee sweep: an arc (about 92° at the start, 163° at the last level) that hits each target in it once, as the leading edge passes over it.
- **Reach:** 46, 60, 75, 90, 106 and 135 world units at whip levels 0 to 5 (a step of 12 a level from 44, then +5%, +7%, +10%, +13%, +15% and +30%).
- **Auto-target:** on a press the whip turns to a target in reach. Enemies come first, then the Clod with the lowest motivation (the nearest among equals). With nothing in reach it swings about the facing. Mouse aim is not used.
- **Right-handed swing:** a targeted swing starts a quarter of the arc behind the aim and sweeps on past it.
- **Cooldown:** a swing is also the cooldown. A press during a swing is ignored. A swing takes 0.61 s at the start and 0.31 s at the last level. Its speed is 10% lower than before at the start, 33% lower at levels 1 to 3, a further 10% lower at level 4 (0.6 of the original speed) and a further 15% lower at level 5 (0.57 of the original speed).
- Tokens do not follow motivation: a hit pays 10 tokens times the tier's multiplier and the whip level's (section 7), with a random spread. Every paying hit gives at least 1 token. Configurable in tuning.
- **Frenzy:** a whip hit that fills a Clod's bar puts it in frenzy for 6 s: passive tokens ×3 and whip tokens ×3 (section 13g).
- *Not active:* the **"Rate limited"** freeze that used to trigger on a full Clod is unplugged from motivation. The code stays for a later mechanic. Its tier durations are kept in tuning: 1 s on Free, 0.7 s on Pro, 0.4 s on Max and 0.1 s on Ultra.
- Values such as tokens, refill and damage vary a little from hit to hit.
- **Whip upgrades**, bought at the drum kit, a separate station in the office at every office level: each level multiplies income (section 7), adds range and arc width, and adds motivation refilled per Clod hit and damage per enemy hit. Five levels, with fixed prices. Level n can be bought only after n stages are finished; until then the drum kit says which stage to finish. The debug menu is not restricted.
- **Whip moves by level** (#14, #17, #40), inspired by God of War (PSP version). Each level also changes the whip's colour and thickness:
  - Level 1: **backhand combo** and **whirl** (charge spin). A press in the second half of a lash chains a lash straight back the other way. Hold the whip below the auto attack: once a lash ends, the whip keeps charging while held. A ring fills (0.45 s) and pings. Release to spin 1.5 turns; each hit does ×1.5 damage and ×1.25 refill. Each level above 1 adds half a turn.
  - Level 2: **long whirl** (long charge). Keep holding until a second, red ring fills (1.3 s). Release for 3 turns, ×2.5 damage and ×1.5 refill, with a shockwave ring.
  - Level 3: **auto attack**. The whip lashes by itself while something is in reach (an enemy, a Clod or a subagent), chaining backhands. Presses no longer start lashes, and it does not lash while a tutorial card that only explains is up. From here holding charges at once, even mid-lash, and the auto lashes go on while the charge builds. Releasing a filled ring spins at once, cutting the running lash short. Auto lashes take twice as long as the same whip without the auto attack. The charge ring fills 15% sooner.
  - Level 4: the charge ring fills 35% sooner than at level 0 (both rings).
  - Level 5: the charge ring fills 65% sooner than at level 0 (both rings).
  - The hold cuts are the total at each level (`tuning.whip.charge.holdReductionByLevel`), not stacked on the level before.
  - Spin reach has its own scale, 44 plus 12 a level, times 1.5 for the whirl and 2 for the long whirl: whirl 120, 138 and 156 at levels 3 to 5, long whirl 184 and 208 at levels 4 and 5.
  - A spin hits each target once per turn. Walking speed is ×0.6 while charging. Releasing before the ring fills does nothing.
  - A press held during a spin queues the next charge: it starts as soon as the spin ends. Releasing before then cancels it.
  - The drum kit prompt names the move the next level unlocks. All values are in `tuning.whip` (`backhand`, `auto`, `charge`, `snapProgress`).
- **Whip look and feel:** the whip is drawn as a tapered rope that curls behind the hand and snaps straight, with a tip trail and a crack spark and sound when the tip snaps. Hits show a white burst and knock the target's figure back (drawing only). Enemy hits, defeats and spin releases shake the screen. Hit-stop (a 45 to 100 ms freeze of the game on those) is off by default. The debug menu's whip lab sets the level directly and switches the look (rope, old sweep, both), hit-stop and shake for A/B tests.
- **Speed from whipping:** each swing adds a walking speed stack (up to 3), and all stacks expire 1.5 s after the last swing. A stack is +10% at whip level 0 and +3% more per level, so full stacks give +30% to +75%. While boosted and walking, wind lines trail behind the player; a stronger boost draws more, longer and brighter lines, and they fade out as the boost expires.
- **Critical hits:** see section 13d.

Planned or open:

- 💡 Combo bonus for whipping at just the right moment, like keeping tempo.
- Open: the token curve and all other numbers (tuned by testing). The main question is still whether whipping and juggling is fun.

## 4. Characters

### Player: The Maestro
- Moves around the office.
- Main action: whip. Trolls can push him back.
- Also repairs, chases intruders and moderates channels.
- 💡 Barks short original lines when whipping.

### Clods
- Sit at desks and type.
- States: working, fleeing, returning, rate limited (unused). Frenzy is a separate state that can overlap them.
- 💡 Hallucinating, offline.
- 💡 Speech bubbles with vibe-coding jokes ("Great catch!", "Compiling shaders… 3%").

## 5. Main goal: port the game

A visible progress bar with milestones, split into stages.

| Stage | Name | Milestones |
|---|---|---|
| 1 | It boots | Recompile runtime, black screen, first crash log, boot menu |
| 2 | It runs | Load a scene, player model, physics / compute simulation, game loop |
| 3 | It renders | Translate shaders, textures, lighting, fix visual glitches |
| 4 | It performs | 15 → 30 → 60 FPS, kill stutter |
| 5 | Native PC | 4K, 120 FPS, ray tracing, upscaling |
| 6 | Modding | Replace Lucy with Mandy, de-cuck Jayson, remove 'woke' content, multiplayer mod |

**Win condition:** finish stage 6 (Modding).

💡 Each stage adds a new threat, so difficulty and variety grow together.

💡 Each milestone shows a fake "screenshot" posted to the community: T-pose characters, pink textures, 2 FPS, and finally the glorious version.

## 6. Events and threats

### 6.1 Police raid
Publisher employees try to raid the studio with police. The player has to whip them out of the office.
- 💡 Warning first (siren, flashing window). If they reach a desk, they confiscate the machine.
- 💡 Barricade the door as an alternative.

### 6.2 Trolls and spammers
Community users spam constantly, hit the Clods and shove the Maestro.

Built:
- A spamming troll hits its Clod about once a second, taking motivation off it. At zero motivation the Clod flees (section 13b).
- A troll walks to its Clod wherever it is, and spams it from just beside it. A Clod that walks back is chased, not spammed.
- Walls stop trolls: a troll walks round them through the doors by the shortest way, and always spams from the Clod's side of a wall, never through one (#48).
- A troll stops following a Clod once it flees. It takes the nearest Clod that is not fleeing and not already claimed by another troll. With no such Clod, it roams the office like a fleeing Clod does.
- A troll with the player in reach gives them a short push away (to 32 to 40 units, by troll level). After a push, no enemy can push again for 2 s (#61).
- A whip hit that does not defeat a troll pushes it back, away from the player. The push eases out over a quarter of a second and stops at a wall. A pushed troll that was spamming stops and walks back to its Clod. Distance drops with troll level (14 to 6 units) and rises 20% per whip level. A DMCA agent is pushed off its TV spot the same way (8 to 5 units) and walks back (#41).
- Trolls have health. Whip them to remove them (about five hits on a level 1 troll with the starting whip).
- **Troll levels:** there are four. A higher level is bigger and has more health, drains more and pays more. Level 4 is the "Huge troll", with its own look and name:

  | Level | Radius | Health | Motivation per hit | Base tokens when defeated |
  |---|---|---|---|---|
  | 1 | 10 | 100 | 10 | 25 |
  | 2 | 13 | 200 | 15 | 50 |
  | 3 | 16 | 350 | 20 | 90 |
  | 4 | 26 | 900 | 25 | 600 |

- **Trolls follow the office level (#60):** the first troll comes after 10 s, and trolls always arrive one at a time. Each wait is a base delay plus a random extra. Office levels 1 to 4 pick each troll's level at random, with more trolls and higher levels as the office grows. Office levels 5 and 6 send a swarm instead: a steady trickle in random order that keeps the same mix over every 8 trolls, one of them huge. All values are in `tuning.troll`.

  | Office level | Most at once | Seconds between trolls | Troll levels |
  |---|---|---|---|
  | 1 | 2 | 10.78-17.97 | level 1 |
  | 2 | 2 | 6.9-11.5 | levels 1, 2 (weights 3, 1) |
  | 3 | 3 | 6.25-10.42 | levels 1, 2, 3 (weights 1, 2, 1) |
  | 4 | 5 | 5.06-8.44 | levels 1, 2, 3 (weights 1, 2, 2) |
  | 5 | 8 | 2.81-4.69 | every 8: one level 4, two level 2, five level 1 |
  | 6 | 8 | 2.34-3.91 | every 8: one level 4, two level 3, five level 1 |

- A troll due while the office is at the limit is skipped; a skipped swarm troll stays in the mix. At office levels 1 to 4 a spawn needs an unclaimed Clod. Swarm trolls come anyway and roam until a Clod is free.
- **Where trolls appear (#59):** each troll picks its own spot, every open spot equally likely. Office levels 1 and 2: the porch below the main room. Levels 3 and 4: also the top-left and top-right corners of the upper (wooden) deck, never its middle. Level 5 and above: also the boat. A boat troll appears standing on the boat and walks ashore onto the concrete deck; it cannot be pushed until it is ashore.
- Whipping a troll to zero health pays tokens by its level (table above) times the whip level multiplier and the highest token multiplier among your Clods' tiers (section 7), shown as a `+N T` pop-up at the troll. It does not depend on tiers and never crits. It is set in tuning. A troll that leaves without being defeated (no Clod to spam) pays nothing.

Planned or open:
- Each troll hit is visible: the troll lunges, and the Clod shakes and flashes red over its shape.
- 💡 Ban trolls as a second way to remove them.
- 💡 Variants: "ETA??" guy, "will it run on my old GPU?" guy, fake download poster.

### 6.2a DMCA agent
A publisher agent who goes for the progress TV instead of the Clods. Built (the name is a working name):
- From office level 2, one agent at a time walks in from an entrance (the porch, or from office level 3 also the middle of the upper deck; round the walls, through the openings) and stands beside the TV. The first comes after 30 s of such time, later ones after 30 to 50 s. The timer pauses while an agent is in the office.
- Agents come in four levels, set by the office level when they spawn and fixed after: level 1 at office level 2, level 2 at 3, level 3 at 4, level 4 at 5 and above. A higher level is bigger (body radius 11, 13, 15 or 17 world units) and drains more.
- While an agent is near the TV (the range at which the player can use it), progress adds nothing. Tokens and motivation are unaffected.
- A near agent also removes progress, whether or not the Clods are working. The rate is its level's share of the office's progress rate from the tokens held (section 13i, criticals not counted), never below the start of the current stage. Office level 2, 3, 4 and 5+ give 75%, 100%, 125% and 150% (`tuning.dmca.stealShareByLevel`).
- Every 0.5 s of stealing shows an amber `-N.N%` pop-up at the TV.
- It has 200 health on every level. Whipping it out pays no tokens. Like a troll, it pushes the player away, with the same shared cooldown.
- All values are in `tuning.dmca` and `tuning.enemies.dmcaAgent` (one entry per level); its walking speed is in the physics tuning.

### 6.3 Takedown notice
Planned (section 13c, TODO #22 and #23).

The publisher takes down the code servers and repositories. Work stops until they are restored.
- The player walks to the server machine and presses a button (or whips it) to clone and respawn the repo.
- 💡 Work not pushed since the last mirror is lost.
- 💡 Buyable mirrors make takedowns less painful.

### 6.4 Announcement channel
Planned (section 13c, TODO #23).

The player keeps a channel open and clean so progress can be communicated.
- The community spams it; the publisher tries to shut it down.
- Actions: clean spam, re-enable the channel, switch to a backup channel.
- 💡 Channel health acts as a **hype** meter: higher hype means more donations or helpers, a dead channel means they drift away.

## 7. Economy and upgrades

**Currency:** tokens, earned by whipping Clods and subagents, by defeating trolls (section 6.2), and by steady income.

**Income:** base × Claude tier × whip level. The office does not multiply income. Only a player with the best upgrades available in a stage reaches that stage's token amounts, and the tokens held drive progress (section 13i). All multipliers are whole numbers, set in tuning.

- **Base:** a working Clod earns 5 tokens a second on Free, and a whip hit pays 10 tokens.
- **Tier** (applies to that Clod's own steady income and the whip hits on it): Free ×1, Pro ×160, Max ×1280, Ultra ×12800, Mythical ×76800, AGI ×2304000, so 5, 800, 6400, 64000, 384000 and 11520000 tokens a second.
- **Tier bonus** (applies to the subagents that Clod owns, and to troll defeats through the highest tier): Free ×1, Pro ×40, Max ×80, Ultra ×200, Mythical ×1200, AGI ×36000.
- **Whip level** multiplies all income: Clod and subagent steady income, whip hits on Clods and subagents, and troll defeats. A troll defeat also uses the highest tier bonus among your Clods (1 with none). The whip level multiplier applies to passive income too. A subagent's income and hits use its owner's tier multiplier.

| Level | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Whip level multiplier | ×1 | ×3 | ×9 | ×27 | ×81 | ×243 |

Steady income (J5): only working Clods pay; fleeing, walking back and rate-limited Clods pay nothing. Income is paid in whole tokens (a fraction carries over). Each working Clod shows it as a `+N T` pop-up at the Clod every second, with the whole tokens it earned since the last pop-up; no sound. The HUD shows the current total rate, multipliers included.

**Start:** one Clod on a free subscription, at the one desk.

**Prices** are fixed, set in `tuning.shop`, `tuning.office` and `tuning.whip.upgrade`. Only the Clod price rises with buying: it depends on the number of Clods owned, not on the office level. K is a thousand, M a million, B a billion.

| Clods owned | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Next Clod | 30K | 1.5M | 45M | 4.5B | 240B |

| Office level | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|
| Office upgrade to this level | 1.5K | 900K | 27M | 900M | 27B |

| Upgrade | Price |
|---|---|
| Tier: Free → Pro, Pro → Max, Max → Ultra, Ultra → Mythical, Mythical → AGI | 3K, 1.8M, 54M, 1.8B, 54B |
| Whip to level 1, 2, 3, 4, 5 | 60K, 3M, 90M, 9B, 900B |

**Office upgrades** are bought from Jayson, the tenant who stands beside the sofa from office level 1. Walking up to him shows his name and the upgrade prompt. He does not block movement.

**The office is Jayson's apartment** (docs/art/APARTMENT_PLAN.md): each office level opens the next room (main room and porch, kitchen, upper deck, bedroom, concrete deck, then server room and toilet). Locked rooms are shown darkened. Walls, railings and locked rooms block everyone: the Maestro, Clods, subagents, trolls and DMCA agents. There are no doors: openings are about 100 wide, room for the biggest troll. Furniture, desks, Jayson and the drum kit block nobody.

**Desks:** the office starts with one desk. Each office upgrade adds one new empty desk for free, and the player buys the Clod for it, up to six desks at office level 6.

*Not active:* **desk spots**, empty places where a desk is bought and which open with milestones. The code is kept (with its prices in `tuning.shop.deskPrices`) in case they return, but no office level has any.

| Upgrade | Effect | Status |
|---|---|---|
| More Clods | More tokens, so faster progress | Built |
| Better subscription (Free → Pro → Max → Ultra → Mythical → AGI) | Bigger motivation bar that drains slower, bigger whip payout | Built |
| Office upgrade | One more room, one more desk and tougher enemies, unlocked by stages | Built |
| Whip upgrade | Higher income, more range, refill and damage, unlocked by stages | Built |
| VPN, then stronger VPN | Fewer or slower raids and takedowns | Planned |
| 💡 Repo mirrors | Faster recovery from takedowns | Idea |
| 💡 Auto-moderator bot | Handles some channel spam | Idea |
| 💡 Coffee machine / server cooling | Slower motivation drain, no overheating | Idea |

💡 Tension to explore: if tokens are also what Clods **consume** while working, the player has to balance earning against spending, which makes upgrades a real choice.

## 8. Easter eggs

Source: every entry in [`INSIDE_JOKES.md`](INSIDE_JOKES.md) is an Easter egg. The user is still gathering them; they are built together in TODO #27 once the user says the list is ready.

Rule: reference the joke, never name or picture the real person.

### 8.1 The 30 FPS vow
- **Source:** a real community post. Someone announced that if the port hits 30 FPS, they will eat their own poo.
- **In game 💡:** an anonymous forum user ("The Vow Guy") posts the promise in the announcement channel early on. The community keeps reminding him as FPS climbs (15… 22… 28…).
- **Payoff 💡:** at the 30 FPS milestone he walks into the office with a plate and a fork. The screen cuts to a "CENSORED" card, the hype meter spikes, and an achievement unlocks: **"A Man of His Word"**.
- 💡 Alternative ending: he tries to delete the post, and you restore it.

## 9. HUD and feedback

Built:
- Health bars over enemies, tooltips over enemies. Clods have no tooltip, motivation bar or tier badge in the office: the Claude icons show both
- Tooltips look like the plain top-right HUD in both HUD styles: outlined HUD-font text over a soft dark shadow, with a bold title and dimmer lines under it, at the HUD's text size whatever the zoom.
- Port progress on the TV in the office: a dark screen in an aqua frame with pink text, showing the percent, the current sub-stage (the milestone being worked towards, `Complete` after the last) and the same gradient bar with its pulse as the top-right corner.
- Near the TV the interaction panel shows the detail: the progress bar, the phase name, the percent and the phase's milestones.
- Claude icons (read-only, a nod to GTA wanted stars): first in the top-right corner, above every other HUD element, with no text. A row of six slots, one face icon per Clod, filled from the right in the order bought, the rest dim. An empty slot whose desk already stands in the office, waiting for its Clod, is whiter than a slot with no desk yet. In the office, a small green up arrow at the top right of a Clod's head marks one whose next tier is unlocked and affordable (while the tutorial runs, only after the Clod upgrade lesson). The expression shows the state: working, being attacked (while an enemy spams it), fleeing, returning, rate limited (grey, asleep) or frenzy. The head is also the motivation bar: orange from the bottom up to the Clod's motivation, a flat, see-through grey above. A fleeing Clod's head is all solid grey. A frenzied Clod's filled part shifts smoothly between pink and blue, with a glow in the same colours. An attacked Clod's face is tinted red: lightly while an enemy spams it, with a smooth, stronger flash after each hit. The nearest Clod within the whip's reach (the starting move's range at the current whip level) has a yellow head border instead of the dark one. With none in reach, no head is marked. Six pips under each face show the subscription tier. Subagents are not shown.
- GTA-style HUD: one box in the top-right corner wraps the whole column, top to bottom:
  - The Claude icons.
  - Tokens and income on one line: `Tokens: 1.25K · +3/s`. The count is in the big number style, the income smaller (whole number; `0/s` when no Clod works; J5).
  - The progress bar of the current stage, as wide as the column, filled with a toned-down gradient that runs from blue at the left end of the bar to pink at the right end, uncovered as the stage advances. A light pulse crosses the filled part left to right to show the rate: its speed rises in line with the rate, is at its fastest (one pass in 0.6 s) from 2%/s, and the pulse is gone while nothing advances. No numbers.
  - Phase on the first progress line under the bar: `Phase: 1 - It boots` (the stage's place in the order, then its name).
  - The sub-stage on the second line, smaller and dim: `Black screen`.
  - A DMCA line, `DMCA stealing -0.40%/s`, only while an agent at the TV is removing progress (section 6.2a).
  - A line for each purchase that is unlocked and affordable now: `House upgrade available`, `Clod upgrade available`, `Whip upgrade available`, `New Clod available`. While the tutorial runs, a line appears only after the lesson on that purchase.
  - The interaction panel.
- A finished phase is announced for a few seconds beside the progress bar (`Phase complete!`, the phase, a pink arrow pointing at the bar). The game goes on.
- The stat lines have no box of their own. Only the interaction panel and the debug menu take clicks; the rest of the column passes them to the canvas.
- Two HUD styles with the same layout and type: boxed (the column box has background, edge and glow) and plain (default: no box or edge; outlined text over one soft dark shadow behind the whole column). A debug menu button switches them; the choice is kept for the browser session. The debug menu keeps its own box in both.
- Action wording: upgrades name what changes, with the price: `Upgrade Free → Pro`, `Upgrade house Lv 1 → 2`, `Upgrade whip Lv 0 → 1` (whip upgrades add the unlocked move on a second line). A locked upgrade is plain dim text, `Clod upgrade locked` (or `House`, `Whip`), with the condition on a second line: `Finish current phase to unlock`, or the phase by number and name when it is another one. Buying reads `Buy Clod` or `Buy desk`. At the highest level: `Clod fully upgraded`, `House fully upgraded` or `Whip fully upgraded`.
- Action buttons have no border. The E key is a solid keycap, greyed when the player lacks the tokens, and the price turns pink.
- Floating numbers: tokens and motivation gained or lost at the Clod, damage at the enemy, the office's progress share at the TV (every 0.5 s), progress a DMCA agent removes at the TV (every 0.5 s, section 6.2a), and each working Clod's steady income at the Clod (every second, whole tokens). Bigger values show bigger numbers, measured against a rolling average per kind, so numbers do not keep growing on screen. Criticals keep the colour of their kind, are larger and end with "!". Regular numbers are small and mostly see-through (opacity 0.3), criticals nearly solid (0.85), and each whip hit on a subagent shows one too (section 13h).
- Big numbers: token amounts (counter, income, prices, pop-ups, debug buttons) read as whole numbers below 1000, then like `1.25K`, `124M`, `3.1B`, `1.2T` (three significant digits, no unit word). Headless JSON keeps raw numbers.

Tutorial (built, #13; see section 9a).

Planned:
- Announcement channel panel
- Alerts for raid, takedown and spam
- 💡 Minimap or off-screen arrows once the office grows

## 9a. Tutorial

An interactive first run, in short lessons that appear when their mechanic does.

- **Cards.** A lesson is a few cards, one point each. A card dims the screen except the player and what it talks about (in the office or in the HUD), and a soft glowing pink arrow points at it, from the screen edge when it is off screen. A card either **explains** (only E moves on, shown as `Next (E)`; not Space, so that whipping does not skip a card) or asks for an **action** (walk, whip, buy, a whip move), shows its keys in the same place and waits for it. Clicks do not advance the tutorial.
- **Look.** Cards share the soft, rounded backing of the top-right menu, without a border. Example icons stand right of the text, except on the cards about the Claude faces, motivation and plan pips, which put them in one row under the text. The cards about a defeated enemy and about critical hits highlight the number itself in the office. The lit areas are well rounded. A Clod being explained is lit together with its desk, with the arrow on the Clod; the frenzy and subagent lessons light the Clod too.
- **Pacing.** After a lesson there are at least 10 s of play before the next one starts. One whose moment passes during that pause comes at the next occurrence. Lessons about something happening right now skip the pause: a Clod walking back, the troll, the DMCA agent, frenzy, taking turns between Clods, the tokens for a kill, critical hits, and the whip moves.
- **Frozen world.** While a card is on screen, everything but the player stands still: no motivation drain, income, progress, enemy or subagent movement. The player can walk; whipping and buying work only on action cards.
- **Lessons:** welcome (who you are, walking, the Clod, whipping, tokens and tokens per second, the Claude icons part by part, progress, phase), a Clod running away (after 2 s of running, so it is seen on the run) and walking back (0.75 s after being caught), the first troll, the first DMCA agent, the first frenzy (with its cooldown), subagents, moving between two Clods to catch more frenzies, the first enemy that paid tokens, being shoved, critical hits, each new whip move (the backhand right after the whip upgrade that unlocks it; later the charge attack, the overcharge and the auto attack), the upgrade walkthrough, and Jayson and the drum kit when first approached.
- **TV.** At 5% of the first phase the player is asked to walk to it, then its panel is explained.
- **Critical hits** are explained at the first critical whip hit (on a Clod's tokens, a subagent or an enemy) from 12% of the first phase.
- **Upgrade walkthrough**, after the first phase: the Clod upgrade (which also spawns more capable subagents) from 1% of the second phase; the house and whip upgrades from 2.5%. Buying a Clod is taught as soon as one is affordable. The percentages only time the lessons, not what the shop unlocks. Buying lessons start once the player can afford the thing; no tokens are given. One the player can no longer afford closes and comes back later. No buying lesson, and no TV, frenzy or subagent lesson, starts while an enemy is in the office, so it does not distract from a fight.
- **Scripted enemies** (from the welcome lesson until each enemy is taught, no ordinary one of its kind spawns):
  - The first troll comes at 20% of the first phase. The lesson starts the moment it appears.
  - The first DMCA agent needs office level 3 and 5% of the phase. It enters on the upper deck when the player is far below the TV (after 60 s wherever the player is). The lesson starts the moment it begins draining, or at the first hit on it.
  - Enemy lessons end at the first hit. The welcome whip lesson ends at the first hit on the Clod.
- Runs once, saved in the browser. The debug menu has `Skip tutorial` and `Restart tutorial`; cards have no skip button. Off in headless mode.

## 10. MVP (first playable)

Goal: find out whether whipping and juggling is fun.

Built, and since extended to all six stages:
- One room, 1–4 Clods (since extended to six desks, section 7)
- Player movement and whip
- Motivation drain and token reward
- One progress bar for Stage 1 only
- One shop upgrade: buy another Clod
- One event: troll

Not yet answered: is it fun. Not built: takedown, announcement channel, raids.

## 11. Tech 💡

Decided: Vite + React + TypeScript, **plain Canvas 2D** for the game world, React for HUD and shop. See `ARCHITECTURE.md`. A browser build is easy to share.

## 12. Content rules

- No leaked code, assets, screenshots or download links.
- Original characters that evoke a reference without copying it (see `ART_AUDIO.md`).
- Whipping stays clearly slapstick.

## 13a. Decisions from the first playtest (2026-11-26)

- **Whip is a sweep:** a melee range attack that sweeps an arc from the Maestro out to max range, with a swing effect. It hits everything in the arc: Clods, so a sloppy sweep can rate-limit motivated ones, and trolls.
- **A whip refills only part of the bar:** a Clod needs several hits to get back to full, so whipping feels clicky and satisfying. Each hit pays tokens, more when motivation was lower. Over-whipping a Clod that is already full still rate-limits it.
- **Enemies have health:** a health bar shows above each troll, and a troll takes several hits.
- **Tooltips:** above enemies, but not Clods or the player, so it is clear what everything is.
- **All interaction is in the room:** there are no shop buttons in the HUD. Walk near something and a prompt appears above it. Press E or click the prompt.
  - At a Clod: upgrade its subscription.
  - At an empty desk: buy a Clod.
  - At an empty desk spot: buy a desk (no spots now, section 7).
  - At Jayson, the tenant beside the sofa: upgrade the office. *This replaces the Maestro's desk, which is removed (#49).*
  - At the drum kit: upgrade the whip.
- **Subscription tiers per Clod:** Free → Pro → Max → Ultra → Mythical → AGI. Each tier gives a bigger motivation bar that drains slower and a bigger whip payout.
- **Stages and office levels:**
  - All stages from section 5 are in.
  - Completing a stage starts the next one at once.
  - Completing a stage also unlocks a paid office upgrade, which brings a bigger room with one more desk.
  - Work needed grows exponentially and prices rise with the office level, so to progress well the player must invest in more Clods and better subscriptions.
- **Tokens are on the Maestro's computer:** the Maestro has his own desk, and its screen shows the token count. There is no token counter in the HUD. *Replaced by a UI counter (section 13e), and the desk is removed (#49).*
- **Progress is on a TV in the office:** its screen shows the percent, the current sub-stage and a small progress bar. Standing near it opens a detailed view of all stages and milestones.

## 13b. Feedback from the second playtest (2026-11-26)

Tasks are listed in `TODO.md`. Built unless marked otherwise.

- **Interaction panel in a fixed corner:** only one interaction is active at a time, so its panel sits in the top-right corner instead of floating over the world, where it overlapped health bars and tooltips.
- **Whip feel:**
  - A press during a swing is ignored, so the swing is also the cooldown. The sweep hits progressively (section 3).
  - An arc of about 92° at the start and 149° at the last level, with a right-handed swing that starts in front of the Maestro and continues over his shoulder.
  - *Built since:* the rope look, per-level moves (backhand, auto attack, whirl, long whirl) and hit feel are in section 3.
- **Whip upgrades:** range, motivation refilled per hit on a Clod, and damage to trolls. Bought at the drum kit.
- **Fleeing Clods:** at 0 motivation a Clod leaves its desk and flees. This replaces slacking completely. One whip hit sends it walking back to its seat, where it works again. It can be whipped again on the way back.
  - It runs away from the player, or from the nearest troll, whenever one is within a flee radius (about 2 whip lengths, a hardcoded constant not linked to the whip range).
  - Out of range, it roams slowly in random directions.
  - Walls stop it. It does not bounce off them. Pinned against a wall while running from a threat, it runs along the wall instead of standing still (#48).
  - Walking back, it goes round the walls through the openings.
  - Trolls cannot catch a fleeing Clod, which runs faster than they walk. They catch it once it roams or walks back.
- **Trolls act on the player:** a troll pushes the Maestro away, at most once every 2 s across all enemies.
  - Built (A9): the troll attack animation, on Clods and on the player. Each hit shows a lunge, timed to the motivation drop.
- Built (#13): **tutorial** (section 9a).

## 13c. Vision feedback, round 3 (2026-11-26)

Tasks are listed in `TODO.md`. Direction: lean towards **Vampire Survivors**: chaos, many moving elements, many interactions, now combined with errands (section 13f). A brainstorm works out how it plays (TODO #18) before the unbuilt items are built.

- **Visible feedback for tokens and progress (partly built):**
  - Built: floating pop-ups for tokens, office progress and per-Clod steady income, such as `+3 T`, `+0.20%` and `+1 T` (section 9).
  - Not built: `+1 FPS` for the FPS vow.
  - The player must see where tokens come from. A short line of text or an icon is enough as an explanation for new players.
  - Built: the progress bar on the TV moves continuously as the coding progresses.
- **Movement speed (built):** the player felt slow. Whipping now gives a short speed boost (section 3).
- **Power-ups (#20):**
  - A fully fed Clod (motivation at maximum) drops a power-up, or killing an enemy drops one.
  - Open: which power-ups exist and how long they last.
- **GTA-style HUD (F6, built):**
  - Tokens sit in the top-right corner, like money.
  - Progress sits under the tokens in the top-right corner, like health (the top-left box was removed in ticket 51).
  - Both are shown on screen, and the TV panel stays for the detail.
  - The token counter is built (section 13e). The interaction panel sits in the top-right corner, under the status lines.
- **Stars: heat from the forces and the community (#22, idea):**
  - Stars (in the sense of heat, the "HEAD" the user wrote about) rise as the player reaches later levels.
  - Higher stars raise the troll rate and the DMCA (takedown) rate, and may bring more channel attention.
  - Open: the star thresholds, what each star adds, and whether stars can drop again.
  - Connects to sections 6.2 (trolls), 6.3 (takedown notice) and 6.4 (announcement channel).
- **Channel and DMCA (takedown) claims (#23):** briefed to the player at the start. Not built.

## 13d. Tiers, critical hits and numbers (2026-11-27)

Tasks are listed in `TODO.md`. Built.

- **Tiers look different (G1):** replaced. The coloured bar under each Clod's sprite is removed; the pips on the Claude icons show the tier (section 9).
- **Tiers unlock with progress (G1):** built. A tier unlocks as soon as its stage starts: stage 1 (It boots) offers only Free, It runs unlocks Pro, It renders unlocks Max, It performs unlocks Ultra, Native PC unlocks Mythical and Modding unlocks AGI, so all six are open in the last stage. Upgrades stop at the highest unlocked tier. A locked next tier shows as locked with its condition, not as maxed, and a top-tier Clod reads "Clod fully upgraded".
- **Higher tiers hold more, drain slower (I2):** built. A higher plan has a bigger motivation capacity and depletes it more slowly. Free holds 100 points, Pro 125, Max 150, Ultra 200, Mythical 225 and AGI 250. Drain is 8 points a second on Free, times 0.8 on Pro, 0.6 on Max, 0.4 on Ultra, 0.3 on Mythical and 0.25 on AGI, which is 6.4, 4.8 and 3.2 points a second. A full bar lasts 12.5, 19.53125, 31.25 and 62.5 seconds. A whip hit refills 20, 25, 30, 40, 45 and 50 points. A troll hit still takes 10 points on every tier, so it is a smaller share of a bigger bar. Whip damage to enemies does not change. Upgrading keeps a Clod's share of its bar.
- **Critical hits (built):** a critical multiplies the result and shows a larger floating number in the same colour, ending with "!". There is no separate sound. All values are in `tuning.critical`.

  | Event | Chance | Multiplier | Scales with |
  |---|---|---|---|
  | Whip tokens | 5% | ×2 | Whip level |
  | Whip motivation refill | 5% | ×1.5 | Whip level |
  | Whip damage to an enemy | 5% | ×2 | Whip level |
  | Progress tick | 2.5% | ×3 | Nothing |
  | Troll drain on a Clod | 5% | ×1.5 | Nothing |

  - Each whip level step adds 25% to the base chance and 10% to the base multiplier. At whip level 5, token criticals are 11.25% for ×3.
  - Tokens and motivation roll separately for each Clod hit. Progress rolls once per 0.5 s office tick, and a critical multiplies that tick.
  - Steady income and troll defeat tokens never crit.
- **Number size follows progression (built):** each kind of number is sized against a rolling average of recent values, never below its starting baseline. The size cap is unchanged.

## 13g. Motivation rework and frenzy (2026-11-27)

Built. This replaces the earlier rules that whip tokens grow as motivation falls and that a full Clod is rate-limited (sections 13a and 13e).

- **Token yield:** a whip hit pays 10 tokens times the tier and whip level multipliers (section 7). The ±20% spread and critical hits (section 13d) still apply.
- **Rate limit unplugged:** a full Clod no longer freezes as "Rate limited". The mechanic is kept in the code, unused, for later.
- **Frenzy:** a whip hit that leaves a Clod's bar full starts a 6 s frenzy. That hit pays the normal amount. In frenzy, passive tokens are ×3 and whip tokens are ×3. Motivation drains and refills as before.
- **No refresh:** hits during frenzy do not extend it. After it ends, 6 s pass before that Clod can enter frenzy again.
- **Enemy hits:** the first enemy hit on a frenzied Clod cancels the frenzy and starts the 6 s pause.
- **Feedback:** the Clod vibrates and shifts between pink and blue (see `ART_AUDIO.md`), a short sound plays at the start, and the HUD income rate includes the multiplier.
- All frenzy values are in `tuning.frenzy`. Start values, to be playtested.

## 13h. Subagents (2026-11-27)

Built. Start values, to be playtested; they are in `tuning.subagents`, and movement values are in the physics tuning.

- **Spawn:** each whip hit on a Clod already in frenzy spawns, on average, 0.375, 0.5, 0.75, 1, 1.25 or 1.5 subagents at whip levels 0 to 5, times the tier's multiplier (1, 1.25, 1.5, 2, 2, 2). Criticals do not affect it. The hit that starts the frenzy spawns none.
- **Where:** beside the Clod, 36 units from it and within the whip's reach of the player, on the side the next forehand sweeps (the other side if a wall is in the way). A subagent spawned by another subagent appears at that one's spot.
- **Models by tier:** Free spawns Haiku only. Pro adds Sonnet, Max adds Opus and Ultra adds Fable. Mythical and AGI spawn the same as Ultra. The pick is random, weighted Haiku 1 on Free; 3 Haiku, 1 Sonnet on Pro; 6, 3, 1 on Max; 12 Haiku, 6 Sonnet, 2 Opus, 1 Fable on Ultra.
- **No maximum alive.** The weights above can be turned into maximums with `limitAlive`.
- **Lifetime:** Haiku 3 s, Sonnet 5 s, Opus 8 s, Fable 12 s. A subagent outlives a frenzy that ends or is cancelled.
- **Tokens:** Haiku 1, Sonnet 1, Opus 3, Fable 10 as base values, both per second while its Clod works and per whip hit (once per swing). Both are tripled while the Clod is in frenzy, and multiplied by the whip level multiplier and the owning Clod's tier bonus (section 7). A hit can crit, is rounded to a whole number and pays at least 1.
- **Progress:** subagents affect it only through the tokens they earn (section 13i).
- **Recursion (off by default):** each hit on a subagent, while its Clod is in frenzy, has a 20% chance to spawn another one for that Clod. Switched in the debug menu (O).
- **Behaviour:** they wander near their Clod's desk, over desks, without stacking, and hurry while the Clod is not working. They stay on the desk's side of the walls; one that is elsewhere walks back round the walls through the doors. Trolls ignore them. They have no motivation or health.
- **Look:** each model has its own walking sprite in the Clod art style, facing the camera and growing in size and detail: the tiny Haiku with a green sprout, Sonnet with a teal headset, Opus with a blue mortarboard, glasses and a bow tie, and Fable with a crown, a purple cape and a gold chain (placeholder art).
- **Information:** the debug menu shows live subagent totals.

## 13i. Progress driven by tokens 

Built. It is the only way the port advances. Start values, to be playtested; they are in `tuning.progress`.

- **Rate:** the stage advances by (0.25 + 0.75 × min(2, √(tokens / scale))) / seconds a second. Seconds for stages 1 to 6 are 80, 130, 155, 165, 185 and 190. The token scales for stages 1 to 6 are 3K, 1M, 30M, 1B, 30B and 1,000B. The tokens are the ones held now, so a purchase slows progress. A stage takes four times its seconds with no tokens, its seconds when holding the scale, and a little over half of them from four times the scale, where the token part stops growing.
- **Clods:** at least one must be working. Their number, tiers and subagents change the rate only through the tokens they earn.
- **Ticks and criticals:** the office has one tick every 0.5 s. It rolls a 2.5% critical for ×3.
- **Feedback:** one `+N.NN%` pop-up at the TV per tick, and the pulse on the progress bar in the top-right corner, which runs faster at a higher rate and is gone while nothing advances (section 9).
- **DMCA agent:** it blocks progress while near the TV, and its level's share of the rate is removed (section 6.2a).

## 13e. Economy, layout and tokens (2026-11-27)

Tasks are listed in `TODO.md`. Built.

- **Yellow tokens in the UI (J1):** tokens are yellow and shown in a UI element on screen, not on an in-world desk or TV. The Maestro's desk no longer shows the count. *The desk is since removed (#49).*
- **Compact desk layout (J2):** desks sit closer together, so one swing reaches more Clods.
- **Rate limit by tier (J3):** the duration depends on the Clod's tier. Starting values: about 1 s on Free and 0.1 s on Ultra, configurable. Pro is 0.7 s and Max 0.4 s. Mythical and AGI are 0.1 s, as Ultra.
- **Troll kills pay (J4):** whipping a troll to zero health pays by troll level (section 6.2), times the whip level multiplier and the highest tier bonus among your Clods. Shown as a pop-up at the troll. Critical hits do not apply.

## 13f. Token flow, enemy levels and errands (2026-11-27)

Recorded only, except the steady token flow (J5) and enemy levels, which are built. Tasks are listed in `TODO.md`.

- **Steady token flow (J5, built):** each working Clod yields tokens per second by its subscription tier, times the tier and whip level multipliers (section 7). Only working Clods pay. The HUD shows the current total rate on the token line. Each working Clod pops its income as `+N T` at the Clod every second (whole tokens, see section 9). No sound for it. Critical hits do not apply.
- **Enemies scale with the game level (built):** the higher the office level, the more enemies spawn and the stronger they are. For now these are trolls of four levels, told apart by stats and visually by size (section 6.2).
- **Later:** new enemies, along with new mechanics they interact with, such as communication channels, git repository availability and heat. Heat basically indicates the game level.
- **Direction: two halves (#21):**
  - *Vampire Survivors:* enemies, hitting, floating numbers.
  - *Overcooked:* the player also runs errands, such as fixing git servers and fighting DMCAs. Others are to be defined.

## 13. Open questions

1. Session length: a 10–15 minute run, or a long idle/tycoon game?
2. Can the player lose? (All machines seized, community gives up, out of tokens?)
3. Are there token sources besides whipping, killing trolls (13e) and the steady Clod income (13f)?
4. Do Clods have specialties (shader, runtime, performance) that you assign per stage?
5. Answered (#65): touch controls too. A floating joystick (eight directions, faint at rest, a dark soft shadow with a pink knob), a Whip button and an Interact button that shows only when there is an action to take; on explaining tutorial cards it is Next. Buttons look like the HUD: dark soft shadow, no fill or border. The top-right column is 30% smaller on touch. One vertical layout, also when the phone is held sideways. Phones zoom 2x. Tutorial cards name the touch controls. The debug menu forces the vertical layout and switches phone zoom.
6. Are the parody names and the final title right?
