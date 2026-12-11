# Hoard Hopper

*A little dragon with big ambitions.*

This describes the game **as it is** (read from `game/game.js` and `game/index.html` on 2026-12-09), then what this finish adds. It is being finished in place at leeway `little`: the mechanics, numbers, assets and feel below are kept.

## Pitch

Hop a little red pixel dragon through four auto-scrolling lava caves, grabbing coins, gems, goblets, crowns and chests while the cave pushes you along. At the end of each cave he flies home and pours the haul onto his hoard, then naps on it for as long as you like. The pile visibly grows from a few coins to a towering mountain of gold, and it's saved for next time.

## Settings

- Platform: both (desktop keyboard; phones held sideways with on-screen buttons)
- Target: web (plain HTML and JavaScript, no build step)
- Scope: small (four caves, one loop; then an endless loop one level deeper)
- Kinds: platformer
- Budget: $20 for generated art and audio; none planned for this finish
- Tools available: openai, gemini, elevenlabs keys; node, python3 + Pillow, playwright-cli, ffmpeg
- Credit: Rich Conlan
- Decisions made on the player's behalf (by the original): auto-scroll with a left-edge push; one flap per jump; three hearts per cave; losing hearts drops treasure, never the hoard; fixed per-cave layouts; an endless loop after cave 4.

## The player's fantasy

A tiny, greedy dragon filling his cave with gold, then curling up on it, purring.

## Core loop

- **10 seconds:** run and hop from ledge to ledge ahead of the scroll, using the flap to stretch a jump or reach a bonus ledge; snatch coins in arcs over the gaps; dodge spikes, fireballs and falling rocks.
- **1 minute:** a whole cave (8,000 to 10,700 px; the scroll runs 112 to 154 px/s and the dragon 300 px/s, so about 30 seconds running ahead, up to a minute and a half at the scroll's pace), ending at the glowing LAIR entrance.
- **Session:** the lair: the haul flies onto the pile, the total counts up, a new stage roars; rest, then the next cave. Four caves, then round again one level deeper, forever.
- **The mechanic it lives or dies by:** the hop-and-flap over lava while the cave scrolls.

## Controls

| Action | Keyboard | Touch | Controller (PlayStation names) |
|---|---|---|---|
| Move left / right | Left / Right arrows, A / D | ◀ ▶ buttons, bottom left (72 px circles, 14 px apart, 16 px from the edges) | left stick or d-pad |
| Jump; again in the air to flap | Space, W, Up (also Z, undocumented) | ▲ button, bottom right (88 px circle) | ✕ (bottom) |
| Start, continue, retry, leave the lair, skip the stash | Space or Enter | tap anywhere on the canvas, or the ▲ button | ✕ (Options also starts from the title) |
| Mute | M | tap the "M: mute" label, bottom right of the canvas (a 120 x 30 logical-px zone) | Create |
| Reset the hoard (title only) | Shift+R | none | △ (top), twice, at least 0.6 s apart |
| Report a bug | Ctrl+Shift+F, or the "Report a bug" button | the "Report a bug" button (title, top right; OUCH! screen, under the retry line) | □ (left) opens it, ○ (right) closes it; filling it in needs a keyboard |
| Pause (caves only) | none | none | Options; ✕, ○ or Options goes on |

- Holding jump gives a full jump; letting go early cuts it short.
- Phones: landscape (the manifest locks it; the 16:9 canvas needs it). The touch buttons show when the device reports touch (`ontouchstart` or `maxTouchPoints > 0`); they float over the canvas's bottom corners.
- Controllers (2026-12-11): read once a frame, before the cave moves, into the same jump and run input as the keys, so a jump by controller is exactly a jump by key: the same buffer, the same short hop on letting go. The stick runs left or right at full speed past 0.35 sideways (lets go at 0.25), as a key does: no half speeds.
- Prompts name the keys or the controller's own buttons, whichever the player touched last (PlayStation's symbols are drawn; Xbox and Nintendo have their letters). The press that first shows the browser a controller only wakes it up.
- Only a controller can pause: Options, or unplugging it in a cave ("Controller disconnected"). A key, a tap or the controller goes on; that press doesn't jump. The keyboard and touch still have no pause, as in the original.
- Browsers don't all count a controller's button as permission to play sound: until a key or a click, the title and the pause screen say "Press any key or click once for sound".

## Structure and difficulty

The caves, in order (`CAVES` in game.js):

| # | Cave | Look | Hazards weighting (fireballs / stalactites / movers) |
|---|---|---|---|
| 1 | Ember Caverns | lava falls, black-and-orange rock | 1.0 / 0 / 0 |
| 2 | Crystal Grotto | blue crystal | 0.2 / 0.35 / 0.12 |
| 3 | Fungal Hollow | glowing mushrooms, mossy rock | 0.3 / 0.25 / 0.25 |
| 4 | Dwarven Deep | dwarven halls, brick | 0.8 / 0.35 / 0.3 |

Level n (0-based) is cave `n % 4` at loop `floor(n / 4)`; the HUD shows "(Depth loop+1)" from the second loop on.

**Generator** (`genLevel`): seeded with `mulberry32(9001 + n * 7919)`, so each level is the same every time it's played.

- Difficulty `diff = min(1, (cave + 2 * loop) / 5)`: 0, 0.2, 0.4, 0.6 on the first loop; 0.4, 0.6, 0.8, 1 on the second; 0.8 then 1 after.
- Scroll speed `min(200, 112 + 14 * cave + 20 * loop)` px/s: 112, 126, 140, 154, then +20 a loop.
- Length: ledges up to `8000 + 900 * cave + 1500 * loop` px, then a 24-tile end ledge; the exit is 9 tiles past its start.
- Start ledge: from x -200 to 14 tiles, at y 380. The dragon starts at x 140.
- Each ledge: gap 55 to 115 + 75·diff px; height change −(70 + 50·diff) to +(70 + 40·diff), clamped to y 210..440; width 4..8 tiles at diff 0, down to 2..5 tiles at diff 1 (tiles are 48 px). Ledges below y 360 reach down into the lava (drawn as pillars).
- Moving ledges: 3 tiles wide, never two in a row; chance `movers · (0.5 + diff) + 0.06 · loop`; vertical (amplitude 40..50 + 35·diff, speed 0.9..1.2 + 0.6·diff) or horizontal (35..45 + 30·diff, 0.9..1.1 + 0.5·diff); they carry the dragon.
- **Every required jump is checked with the real physics** (`canReach`, the same `physStep` the game uses), trying several jump and flap timings, with a spare margin of 34 − 14·diff px. If a jump fails, the gap shrinks by 18 px and the height eases back, up to 15 times, then falls back to a flat 40 px gap. Moving ledges must be reachable at their middle and at least one of their ends.
- **Cave 1 on the first loop never needs the flap** (`allowFlap` is false only there).
- Treasure (see Win, lose and progress for values): a coin arc over 65% of gaps; on non-spiked ledges, a gem (chance by cave: 0.25, 0.32, 0.38, 0.45; ruby or emerald) or else, half the time, a row of coins; spikes come with three coins above them.
- Spikes: only on ledges at least 6 tiles wide and not moving, in the middle, chance 0.35 + 0.4·diff.
- Bonus ledges: 2 tiles wide, 140..165 px above a non-moving ledge lower than y 300, chance 0.16, 0.22, 0.27, 0.32 by cave; added only if reachable with jump + flap; each holds one rare treasure: goblet / crown / chest at 75/22/3% in cave 1, 55/35/10, 40/40/20, 25/40/35% in cave 4.
- Stalactites: chance `stalactites · (0.6 + diff) + 0.08 · loop` per ledge; one hangs above the ledge, shakes for 0.45 s when the dragon comes within 170 px, then falls (0.8 × gravity).
- Fireball spouts: in gaps wider than 90 px after a ledge at least 3 tiles wide; chance `fireballs · (0.3 + 0.4·diff) + 0.08 · loop`; one fireball every 2.4..3.4 − 0.6·diff s, launched at 880..1000 px/s under 0.7 × gravity. Fireballs are a pure function of time.
- The end ledge sits at y 380 unless that isn't reachable, then near the last ledge's height; six coins in an arc on it.

**Avoiding frustration:** three hearts per cave; 1.6 s of invulnerability after a hit; lava respawns you on a safe on-screen ledge; jump buffer (0.12 s) and coyote time (0.09 s); generous hurt boxes (6 px inset on the dragon, 10 px on spikes); a margin on every jump; the hoard at home is never at risk.

## Win, lose and progress

- **Treasure values:** coin 10, ruby 50, emerald 75, goblet 150, crown 300, chest 500. Collected treasure goes in the bag (HUD counter, top right).
- **Finishing a cave:** run past the exit (2 tiles before `endX`): "complete" sound, the screen fades to gold, and the dragon runs into the lair.
- **Hurt** (spikes, fireball, falling rock, lava): lose a heart, shake, the last up to 3 treasures in the bag are lost ("-treasure!"); spikes, fire and rock bounce you up (vy −560); lava respawns you. While invulnerable, other hazards are ignored and lava respawns you without costing a heart.
- **Out of hearts:** the OUCH! screen ("The treasure you gathered tumbles into the lava... Your hoard back home is safe."); Space or tap after 0.8 s retries the same cave with an empty bag.
- **Hoard stages** (`HOARD_STAGES`): An Empty Lair (0), A Modest Stash (1+), A Respectable Heap (2,500), A Glittering Mound (7,000), A Mountain of Gold (15,000), A Legendary Hoard (30,000). Stages 1 to 5 use `hoard1..5.png`; the pile widens smoothly within a stage (170 to 600 px wide) and keeps swelling after 30,000 (600 to 740 px by 100,000). A new stage: roar, shake, "YOUR HOARD GROWS!" banner.
- **The game never ends:** after Dwarven Deep, the next cave is Ember Caverns at Depth 2, and so on.
- **Saved** (localStorage `hoard-hopper-save-v1`): `{ hoard, level, items }` (items counts each treasure type ever stashed), written when the dragon enters the lair. Mute is saved under `hoard-hopper-muted`. A run abandoned mid-cave keeps nothing from that cave.

## Screens

- **Loading:** "Loading the caves... N%".
- **Title:** the lair backdrop, the saved pile if any, the big flying dragon, "HOARD HOPPER", the tagline, "Press SPACE / tap to start" (or "continue"), two lines of controls and goal, the hoard total and next cave (with "(Depth N)" past the first round; "(Shift+R resets)" on keyboards before that), "M: mute" on a dark pill; on small screens every canvas text is at least 12 CSS px, and the "Grab treasure..." line is left out so the rest fits; HTML links: synapticnoise.com (bottom left), GitHub (bottom right), Report a bug (top right).
- **Cave intro (1.6 s):** "Cave N" and the cave's name over the level, fading out; the cave runs (hazards move) but the dragon waits.
- **Play HUD:** three pixel hearts (top left), cave name and depth with a progress bar (top centre), coin icon and bag value (top right), "M: mute" (bottom right).
- **Exit:** the dragon runs right as the screen fades to gold (1.3 s).
- **Lair:** the dragon trots in, stands while the haul flies onto the pile (several pieces at a time for big hauls), flies up onto the pile, then lounges with Zzz's and purrs. Header: THE HOARD, total gold, the stage name, "+N from <cave>". Footer: "SPACE / tap to skip" during the stash, then "Rest as long as you like. Press SPACE / tap to venture into <next cave>".
- **OUCH!:** as above, with "Report a bug" under the retry line.
- **No settings screen** (mute is a key or a tap), **and no pause screen,** except with a controller: "Paused" over the dimmed cave. While the bug form is open the game freezes.

## Juice

Already in the game, all kept:

- Screen shake on hurt and on a new hoard stage.
- Particles: landing dust in the cave's edge colour, wing-flap puffs, coin and gem bursts by colour, hurt bursts, lava embers rising, fireball trails, sparkles on gems, lava splash when a stalactite falls in, gold sparkles on the pile.
- "+value" pop-ups for gems and better; "-treasure!" when hurt.
- Treasure bobs; moving ledges have a pulsing light.
- Blinking dragon while invulnerable.
- Coin sounds pitch-shifted at random; a coin chime per piece during the stash.
- Music cross-fades (0.6 s out, 0.8 s in) between scenes.
- Animated lava surface with two sine waves and drifting highlights.
- The LAIR entrance glows at the end of each cave.

## Art direction

- Style: detailed 16-bit pixel art, warm and cozy; a cute red dragon with a cream belly and small wings.
- Style anchor: the nanogen pixel dragon (`media/showcase/pixel-dragon.png`); anim8gen's frames follow it.
- Palette: lava orange and gold (#ffd34d, #f6d58a on near-black #0b0708), per-cave edge colours: ember #ffb347, crystal #c9f1ff, fungal #c6ff9a, dwarven #ffe9a8.
- Camera: side view. Logical resolution 960 x 540, scaled to fit with letterboxing, `image-rendering: pixelated`. Tiles 48 px. Dragon frames 128 px drawn at 0.8.
- Font: Press Start 2P (bundled, OFL).
- Backdrops are drawn 1.3× screen height with mirrored repeats for a seamless panorama at 0.35 parallax.

## Audio direction

- Music (looping, cross-faded): a theme per cave (about 75 s each), a lullaby for the lair and title (45 s).
- Sound effects: jump, flap, coin, gem (and better), hurt, lava (lava and fireball hits), complete (cave exit), stash (pile done), purr (every 9 to 15 s in the lair), dragon roar (start from the title; new hoard stage).
- Web Audio: master, music (0.45) and sfx (0.8) gains; started on the first key or tap; M mutes everything.

## Asset list

Every existing asset is **keep**. Nothing new is planned.

| ID | What it is | Tool | Size and format | Transparent | Animation | Priority | Status |
|---|---|---|---|---|---|---|---|
| cave1..4 | cave backdrops | nanogen | 2546 x 1080 JPG, `game/assets/bg/cave1..4.jpg` | no | none | must | **keep** |
| lair | lair backdrop (title and lair) | nanogen | 1935 x 1080 JPG, `game/assets/bg/lair.jpg` | no | none | must | **keep** |
| rock1..4 | ledge textures | nanogen | 192 x 192 JPG, `game/assets/tiles/rock1..4.jpg` | no | none | must | **keep** |
| coin, ruby, emerald, goblet, crown, chest | treasure | nanogen | about 160 px PNG, `game/assets/items/*.png` | yes | none | must | **keep** |
| spikes, stalactite | hazards | nanogen | PNG, `game/assets/items/spikes.png`, `stalactite.png` | yes | none | must | **keep** |
| hoard1..5 | the pile at each stage | imagegen2 | 616 to 1000 px wide PNG, `game/assets/sprites/hoard1..5.png` | yes | none | must | **keep** |
| run-0..3 | dragon run loop | anim8gen (imagegen2 frames) | 128 x 128 PNG, `game/assets/sprites/dragon/run-*.png` | yes | 4 frames | must | **keep** |
| fly-0..3 | dragon fly loop | anim8gen (imagegen2 frames) | 128 x 128 PNG, `game/assets/sprites/dragon/fly-*.png` | yes | 4 frames | must | **keep** |
| lounge-0..1 | dragon napping | anim8gen (imagegen2 frames) | 128 x 128 PNG, `game/assets/sprites/dragon/lounge-*.png` | yes | 2 frames | must | **keep** |
| music-cave1..4, music-lair | music | audiogen | MP3, `game/assets/audio/` | n/a | loop | must | **keep** |
| sfx-*, dragon-roar | sound effects | audiogen | MP3, `game/assets/audio/` | n/a | none | must | **keep** |
| icons | favicon, apple-touch, 192, 512, maskable | unknown (from the dragon art) | PNG, `game/*.png` | favicon only | none | must | **keep** |
| social-card | share preview | unknown (from the lair art) | 1200 x 630 JPG, `game/social-card.jpg` | no | none | must | **keep** |
| font | Press Start 2P | bundled (OFL) | WOFF2, `game/fonts/` | n/a | none | must | **keep** |
| README media | screenshots, showcase art, GIFs, roar | screenshots; nanogen, imagegen2, anim8gen, audiogen | `media/screenshots/`, `media/showcase/` | | | should | **keep** |

Full list with files, sizes and uses in `design/ASSETS.md`.

## Tech plan

- Files: `game/index.html` (canvas, touch buttons, corner links, bug form, Ctrl+Shift+F shortcut, error capture, service worker registration), `game/game.js` (everything else, one classic script), `game/sw.js`, `game/manifest.webmanifest`, `game/vendor/gh-feedback.js`, `game/fonts/`, `game/assets/`.
- Loop: `requestAnimationFrame`, frame time capped at 0.05 s; caves run on a fixed 1/120 s step.
- Physics (`physStep`, shared by game, generator and bot): gravity 2300, jump 830, flap 720, run 300, acceleration 2600, max fall 1100; short hop: 1.4× extra gravity while rising faster than 300 and jump isn't held; one flap per airtime (reset on landing or respawn); flap timer 0.45 s for the wing animation. Player box 58 x 44. One-way ledges (land from above only). Lava surface at y 492; touching y 502 hurts.
- Camera (`camStep`): moves at the cave's speed, faster when the dragon is past 55% of the screen (2.5 × the distance a second), stops at the end. The dragon is held between 4 px from the left edge (the push) and the right edge.
- Scaling: `fit()` scales the canvas to fit, letterboxed; positions the HTML corner links.
- Input: keyboard map, canvas `pointerdown`, touch buttons; all ignored while the bug form is open.
- Audio: Web Audio buffers, loaded on the first input.
- Saving: localStorage (above).
- Installing: web manifest (fullscreen, landscape) and icons; `sw.js` caches the files the Pages workflow stamps into it; skipped on localhost unless `?sw`.
- Debug hook: none yet beyond a `botInput` variable and a `stats.hurts` log (this finish adds one, below).
- Report a bug: `gh-feedback` form to zeveck/hoardhopper (`bug.yml`), with a screenshot and the game state (`reportState`).
- Publishing: `.github/workflows/pages.yml`, one deploy job that stamps the service worker and uploads `game/`.

## What this finish adds

- **A test hook,** `window.__game`: the current state (scene, level, cave, depth, player position and hearts, bag, hoard, camera, time), `goToLevel(n)` / `startLevel(n)`, and a bot driver (set and clear the input function the game already reads through `botInput`).
- **A replayable bot and recorded solutions** proving each of the four caves, and one level of the deeper loop, can be finished: input recordings that replay deterministically on the fixed step and seeded layouts, kept with the play-test.
- **Fixes only for clearly broken things** found in play-test and the reviews (see `design/ORIGINAL.md`), in the original code's structure and style. The quirks listed there are kept.
- **gamegen's extras:** the shared design page and plans card, an art sheet, a walkthrough, a trailer, and a README making-of section.
- **The current Pages workflow** (gamegen's two-job template), keeping the service worker stamping.

## Cut list

Everything new is optional; the game as it is stays whole. Drop first, in order: the trailer, the walkthrough, the art sheet, the shared design page, the deeper-loop recorded solution, then the clearly-broken fixes that are cosmetic. The test hook and the four cave solutions are the last to go.

## Effort and cost estimate

- **Effort:** small. A test hook and bot in game.js; four to five recorded runs; a handful of small fixes; the extras.
- **Cost:** $0 for assets (none planned; every asset is kept).

## Definition of done

- [ ] Starts with no errors at every targeted size (desktop 1280 x 720, phone 844 x 390).
- [ ] Every cave can be completed (recorded bot solutions for all four caves and one deeper loop).
- [ ] Losing and retrying works; the hoard is never lost.
- [ ] The game can always go on, even when played wrong ("No soft-locks" in review-roles.md).
- [ ] Every control works on every targeted platform.
- [ ] Every screen looks finished at every targeted size, from the first load.
- [ ] Music and sound play (after the first tap or key), and mute works.
- [ ] Progress is saved and restored.
- [ ] (Web) Installs as an app and works offline.
- [ ] Every kept quirk in `design/ORIGINAL.md` is still there.

## Decisions after design review round 1 (2026-12-09; these override "What this finish adds" where they differ)

**Proof that every cave can be finished (deterministic)**
- `window.__game` hook: `state()` (scene, level, levelTime, step, player x/y/vx/vy/onGround/hearts, camX, bagValue, hurts, endX, hoard), `goToLevel(n)` (starts level n and snaps straight to play with `levelTime = 0`, so every run starts identically), `runUntil(step)` / `pause()` / `resume()` (the fixed 1/120 s update loop stops at an exact step, so a real `keyboard.down/up` can land between steps), `snapshot()` / `restore()` (player, camX, levelTime, step, stalactites, items, bag, hearts) for the solver, and `setBot(fn|null)` over the existing `botInput`.
- A solver in `design/solutions/solve.mjs` (outside `game/`, so the service worker never ships it) searches over the real `physStep` with macro actions (run, jump with a hold length, flap at a chosen step), depth-first with beam pruning, **requiring zero hurts**. It records each solution as key events by sim step: `design/solutions/level-<n>.json` for levels 0–3 (the four caves) and level 4 (Ember Caverns at depth 2, the first with the flap needed). `design/solutions/replay.mjs` replays each with real key presses in a browser, pausing at each recorded step, and checks the cave ends with zero hurts. A test also dies at the very end of a cave and checks OUCH! → retry works.

**Phone fixes (the "clearly broken" list)**
- **Mute tap:** the mute zone is checked before a tap counts as "start/advance", and returns early.
- **Mute on touch:** a small speaker icon button (at least 44 CSS px) in the top-right, below the treasure counter, on touch devices; the "M: mute" label shows only for keyboards.
- **Touch buttons:** shown only in the cave scene (not title, lair, OUCH!). Layout rule: if the letterbox gutter beside the canvas is at least 64 CSS px, ◀ ▶ sit in the left gutter and ▲ in the right gutter (56 px buttons); otherwise they overlay at about 70% opacity, 56 px, inside the lava band (below logical y 492), clear of the play area. Checked at 844x390, 852x393 and 667x375.
- **Text:** a minimum of 12 logical px everywhere (desktop too); the title hint and lair footer lines are split onto two lines so they fit 960 px; on touch the wording says "Hold ◀ ▶ to move, ▲ to jump, ▲ again in the air to flap" and "Tap to start/continue".
- **Portrait phones:** a "Turn your phone sideways" overlay on touch devices in portrait; the game is frozen while it shows.
- **Backgrounded tab/app:** music and sound suspend while hidden and resume when visible (unless muted); held keys and touch buttons are cleared on blur and hide, so the dragon never runs on by itself.
- **Shift+R** (wipe the hoard) asks first: "Press Shift+R again to reset your hoard", within 3 s.
- Up and W also start, continue and retry, like Space.

**Kept as they are:** every quirk in ORIGINAL.md (no pause screen; the cave's push; one flap per jump; treasure loss; fixed seeds; the endless loop; touch buttons on touchscreen laptops; "Cave 5" at depth 2).

**Service worker:** unchanged behaviour (a returning player gets the new version on the launch after the update, as before); offline and update are checked on a stamped copy (`?sw=1`, VERSION changed, reload twice, old cache deleted). Test files stay outside `game/`.

**Pages workflow:** the current two-job template, keeping this game's stamp step and its exclusions; the deploy runs once the branch is merged into main.

**Assets:** none new (the art and sound review found no gap). The trailer shows a hurt as a blink-and-shake moment, and the lair stash and stage roar.

Definition of done adds: solutions for levels 0–4 replay with zero hurts by real keys; backgrounding stops the music; portrait shows the turn-sideways notice; mute works on touch without starting the game; no text below 12 logical px; touch buttons clear of the play area at the three phone sizes.
