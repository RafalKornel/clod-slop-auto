# Game Design: Port Studio (working title)

> Status: brainstorming draft, updated 2026-11-26.
> Items marked 💡 are suggestions that are not yet confirmed.

## Decisions so far

- **2D top-down.**
- **Whipping rewards low motivation:** whip the mascots that need it, not everyone nonstop.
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

## 2. Perspective

2D top-down. The port progress shows up on an in-game monitor, where the visuals get better as you advance.

## 3. Core loop

1. Clods sit at desks and work, which advances the port.
2. Each Clod has a **motivation bar** above its head that drains over time.
3. The player walks around and **whips** Clods with low motivation.
4. A useful whip restores motivation and earns **tokens**, the game's currency.
5. Tokens buy upgrades: more Clods, better plans, more machines.
6. Random events interrupt the work.
7. Reach milestones, unlock the next stage, repeat.

### The office is a drum kit (after the first playable)

- Each working Clod adds a percussion layer.
- A motivated office sounds like a tight band. A fleeing Clod falls out of rhythm.
- The player can **hear** who needs whipping.
- 💡 Perfectly timed whips land on the beat and give a combo.
- 💡 A raid cuts the music to silence, then the siren.

### Whip rules

- Tokens scale with how low motivation was. A nearly full bar gives nothing.
- 💡 Over-whipping triggers **"Rate limited"**: the Clod stops for a cooldown.
- 💡 Combo bonus for whipping at just the right moment, like keeping tempo.
- Open: the exact threshold and token curve (tune in the prototype).

## 4. Characters

### Player: The Maestro
- Moves around the office.
- Main action: whip.
- Also repairs, chases intruders and moderates channels.
- 💡 Barks short original lines when whipping.

### Clods
- Sit at desks, type, show a motivation bar.
- States: working, fleeing, returning, rate limited.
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
| 5 | Master Race | 4K, 120 FPS, ray tracing, DLSSish |

**Win condition:** 4K 120 FPS with ray tracing and AI upscaling.

💡 Each stage adds a new threat, so difficulty and variety grow together.

💡 Each milestone shows a fake "screenshot" posted to the community: T-pose characters, pink textures, 2 FPS, and finally the glorious version.

## 6. Events and threats

### 6.1 Police raid
Publisher employees try to raid the studio with police. The player has to whip them out of the office.
- 💡 Warning first (siren, flashing window). If they reach a desk, they confiscate the machine.
- 💡 Barricade the door as an alternative.

### 6.2 Trolls and spammers
Community users spam constantly and hit the Clods.
- A spamming troll hits its Clod about once a second, taking motivation off it. At zero motivation the Clod flees (section 13b).
- A troll walks to its Clod wherever it is, and spams it from just beside it. A Clod that walks back is chased, not spammed.
- A troll stops following a Clod once it flees. It takes the nearest Clod that is not fleeing and not already claimed by another troll. With no such Clod, it roams the office like a fleeing Clod does.
- Remove them by whipping, or ban them.
- 💡 Variants: "ETA??" guy, "will it run on my old GPU?" guy, fake download poster.

### 6.3 Takedown notice
The publisher takes down the code servers and repositories. Work stops until they are restored.
- The player walks to the server machine and presses a button (or whips it) to clone and respawn the repo.
- 💡 Work not pushed since the last mirror is lost.
- 💡 Buyable mirrors make takedowns less painful.

### 6.4 Announcement channel
The player keeps a channel open and clean so progress can be communicated.
- The community spams it; the publisher tries to shut it down.
- Actions: clean spam, re-enable the channel, switch to a backup channel.
- 💡 Channel health acts as a **hype** meter: higher hype means more donations or helpers, a dead channel means they drift away.

## 7. Economy and upgrades

**Currency:** tokens, earned by whipping Clods that need it. (Further income sources are still open.)

**Start:** one Clod on a free subscription, one computer.

| Upgrade | Effect |
|---|---|
| More Clods | More parallel work |
| Better subscription (💡 Free → Plus → Ultra) | Faster work, fewer rate limits |
| More computers / desks | Room for more Clods, faster compile |
| VPN, then stronger VPN | Fewer or slower raids and takedowns |
| 💡 Repo mirrors | Faster recovery from takedowns |
| 💡 Auto-moderator bot | Handles some channel spam |
| 💡 Better whip | Longer range, hits several targets |
| 💡 Coffee machine / server cooling | Slower motivation drain, no overheating |

💡 Tension to explore: if tokens are also what Clods **consume** while working, the player has to balance earning against spending, which makes upgrades a real choice.

## 8. Easter eggs

Rule: reference the joke, never name or picture the real person.

### 8.1 The 30 FPS vow
- **Source:** a real community post. Someone announced that if the port hits 30 FPS, they will eat their own poo.
- **In game 💡:** an anonymous forum user ("The Vow Guy") posts the promise in the announcement channel early on. The community keeps reminding him as FPS climbs (15… 22… 28…).
- **Payoff 💡:** at the 30 FPS milestone he walks into the office with a plate and a fork. The screen cuts to a "CENSORED" card, the hype meter spikes, and an achievement unlocks: **"A Man of His Word"**.
- 💡 Alternative ending: he tries to delete the post, and you restore it.

## 9. HUD

- Port progress bar with the current milestone
- Token counter
- Motivation bars over Clods
- Announcement channel panel
- Alerts for raid, takedown and spam
- 💡 Minimap or off-screen arrows once the office grows

## 10. MVP (first playable) 💡

Goal: find out whether whipping and juggling is fun.

- One room, 1–4 Clods
- Player movement and whip
- Motivation drain and token reward
- One progress bar for Stage 1 only
- One shop upgrade: buy another Clod
- One event: troll

Next: takedown, announcement channel, raids, remaining stages.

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
- **Tooltips:** above Clods and enemies, but not the player, so it is clear what everything is.
- **All interaction is in the room:** there are no shop buttons in the HUD. Walk near something and a prompt appears above it. Press E or click the prompt.
  - At a Clod: upgrade its subscription.
  - At an empty desk: buy a Clod.
  - At an empty desk spot: buy a desk.
  - At the Maestro's desk: see the tokens and upgrade the office.
- **Subscription tiers per Clod:** Free → Plus → Pro → Ultra. Each tier gives faster work, slower motivation drain, fewer rate limits and a bigger whip payout.
- **Stages and office levels:**
  - All five stages from section 5 are in.
  - Completing a stage starts the next one at once.
  - Completing a stage also unlocks a paid office upgrade, which brings a bigger room with more desk spots.
  - Desks are bought one by one within the current level.
  - Work needed and prices grow exponentially, so to progress well the player must invest in more Clods and better subscriptions.
- **Tokens are on the Maestro's computer:** the Maestro has his own desk, and its screen shows the token count. There is no token counter in the HUD.
- **Progress is on a TV in the office:** its screen shows a small progress bar. Standing near it opens a detailed view of all stages and milestones.

## 13b. Feedback from the second playtest (2026-11-26)

Recorded only; nothing is built yet. Tasks are in `TODO.md` phase E.

- **Interaction panel in a fixed corner:** upgrade and interaction prompts overlap Clod and troll tooltips (health, info). Only one interaction is active at a time, so its panel moves to a fixed screen corner instead of floating over the world.
- **Whip feel (high priority):**
  - The whip can be spammed. Pressing whip mid-swing cancels the current swing and starts a new one at once. The cancelled swing's untraveled part hits nothing.
  - So the sweep hits progressively: a target is hit when the sweep passes over it, not all on the first step.
  - A wider arc: about 120–130° (now about 92°).
  - The whip "is not really whipping" yet; its look and feel need work later.
- **Whip upgrades:** the whip is upgradable: range, motivation refilled per hit on a Clod, and damage to trolls.
- **Fleeing Clods (built):** at 0 motivation a Clod leaves its desk and flees. This replaces slacking completely. One whip hit sends it walking back to its seat, where it works again. It can be whipped again on the way back.
  - It runs away from the player, or from the nearest troll, whenever one is within a flee radius (about 2 whip lengths, a hardcoded constant not linked to the whip range).
  - Out of range, it roams slowly in random directions.
  - Walls stop it. It does not bounce off them.
  - Trolls cannot catch a fleeing Clod, which runs faster than they walk. They catch it once it roams or walks back.
- **Trolls act on the player (idea):** for example, a troll pushes the Maestro away.
- **Tutorial:** the game is hard to read now. A tutorial explains each part: moving and whipping, motivation, trolls, buying desks and Clods, tiers, the TV and stages, the Maestro's desk and office upgrades.

## 13c. Vision feedback, round 3 (2026-11-26)

Recorded only, nothing built. Tasks are in `TODO.md` phase F. Direction: lean towards **Vampire Survivors**: chaos, many moving elements, many interactions. The brainstorm decides the final direction before anything is built.

- **Claude escapes when hit by a troll (problem):**
  - Today a Clod runs away when a troll hits it, and the troll then moves on to the next Clod. One unmaintained troll can spread across all Clods, and they all run around unproductive.
  - Open: a replacement for the escape at zero health (the user wants a different idea here; not yet chosen).
- **Visible feedback for tokens and progress (high priority):**
  - Floating pop-ups on each hit: `+3 T` for tokens, `+1%` for progress, `+1 FPS` for the FPS vow, and similar.
  - The player must see where tokens come from. A short line of text or an icon is enough as an explanation for new players.
  - The progress bar should move continuously as the coding progresses on the TV.
- **Movement speed:** the player feels slow. Open: a plain speed increase, progression, an upgrade, or power-ups.
- **Power-ups:**
  - A fully fed Clod (motivation at maximum) drops a power-up, or killing an enemy drops one.
  - Open: which power-ups exist and how long they last.
- **GTA-style HUD (idea):**
  - Tokens sit in the top-right corner, like money.
  - Progress sits in the top-left corner, like health.
  - Both are shown on screen, and the TV panel stays for the detail.
- **Stars: heat from the forces and the community (idea):**
  - Stars (in the sense of heat, the "HEAD" the user wrote about) rise as the player reaches later levels.
  - Higher stars raise the troll rate and the DMCA (takedown) rate, and may bring more channel attention.
  - Open: the star thresholds, what each star adds, and whether stars can drop again.
  - Connects to sections 6.2 (trolls), 6.3 (takedown notice) and 6.4 (announcement channel).

## 13. Open questions

1. Session length: a 10–15 minute run, or a long idle/tycoon game?
2. Can the player lose? (All machines seized, community gives up, out of tokens?)
3. Are there token sources besides whipping?
4. Do Clods have specialties (shader, runtime, performance) that you assign per stage?
5. Desktop only, or touch controls too?
6. Are the parody names and the final title right?
