# Hoard Hopper: the original, surveyed

Surveyed 2026-12-09 from zeveck/hoardhopper at `24a6b23` (branch `gamegen-finish`, nothing uncommitted but an untracked `.playwright/` folder from the survey's browser), at leeway `little`. Played in a browser at 1280 x 720 and as a phone at 844 x 390 (title, intro, play at 8, 20 and 39 s, and after).

## What it is

A finished, published web game (https://hoardhopper.synapticnoise.com): 7 commits from 2026-10-18 to 2026-11-14. The first commit is the whole game; later ones add the social card and SEO tags, the MIT license, the installable offline PWA, the title-screen links, and the Report a bug button and form. Nothing was half-done when it stopped. Already in gamegen's layout: the game in `game/`, README and `media/` beside it, a Pages workflow publishing `game/`. No `design/` folder before this one.

## What works

- **Loads and runs** with no errors on desktop and phone sizes; a loading screen with a percentage (`frame`, scene `loading`), then the title once images and the font are ready.
- **The core loop is complete:** title, cave intro, play, exit, lair stash, rest, next cave (`frame`, `startLevel`, `enterLair`, `updateLair`).
- **Four distinct caves** with their own backdrop, ledge texture, edge colour, music and hazard mix (`CAVES`), then an endless loop one level deeper (`genLevel`: `caveIdx = n % 4`, `loop = floor(n / 4)`).
- **Fair level generation:** every required jump is tested with the game's own physics before it's kept, with a spare margin, shrinking gaps that fail (`canReach`, the loop in `genLevel`); moving ledges are tested at their middle and ends; bonus ledges are added only if reachable; the first cave never needs the flap (`allowFlap`).
- **Difficulty and treasure rise together:** `diff`, scroll `speed`, length, ledge widths, gap sizes, hazard chances, and the `LOOT` table (gems 25% to 45%, chests 3% to 35%).
- **One shared physics step** for game, generator and bot (`physStep`), on a fixed 1/120 s step (`frame`): jump buffer, coyote time, variable jump height, one flap per jump, riding moving ledges.
- **Hazards:** lava (respawn on a safe on-screen ledge, `respawn`), spikes, deterministic fireballs (`fireballsAt`), stalactites that shake then fall.
- **Forgiving damage:** three hearts, 1.6 s invulnerability with blinking, only up to 3 treasures lost per hit, the hoard never at risk (`hurt`, `drawFail`).
- **The hoard grows visibly:** five pile images, smooth growth within a stage and beyond the last, a roar, shake and banner at each new stage (`pileGeom`, `HOARD_STAGES`, `updateLair`); the pile also shows on the title.
- **Rest as long as you like:** the lounge loop with Zzz's and periodic purrs never times out (`updateLair` phase `rest`); the stash can be skipped.
- **Saving:** hoard, next level and treasure counts in localStorage, mute too (`loadSave`, `writeSave`, `toggleMute`).
- **Audio:** per-scene music with cross-fades, a sound for every action (`playMusic`, `sfx`), unlocked on the first input.
- **Phones:** on-screen buttons, landscape fullscreen manifest, installable, offline via a stamped service worker (`sw.js`, `pages.yml`).
- **Report a bug:** title and OUCH! screens, Ctrl+Shift+F from anywhere even if the game has crashed, game freezes while the form is open, screenshot and state attached (`index.html`, `reportState`).
- **Page polish:** social card, icons, Open Graph and Twitter tags, canonical URL, robots and sitemap.
- **Test seams already there:** a `botInput` variable the player update reads (`updatePlayer`), a `stats.hurts` log, deterministic seeds; but no `window.__game` hook.

## What's broken or rough

Clearly broken (fix in this finish):

1. **Tapping "M: mute" also starts or advances the game.** The canvas `pointerdown` sets `anyPressed` before checking the mute zone, so on the title it starts the game, in the lair it leaves for the next cave, and on OUCH! it retries.
2. **Touch buttons cover the play area on phones.** At 844 x 390 the canvas is 693 px wide and the ◀ ▶ buttons sit over its bottom-left corner, exactly where the scroll pushes the dragon and where ledges, coins and lava are; the ▲ button overlaps the right edge where the next ledges arrive (phone-2-play-*, phone-3-after).
3. **Tiny text on phones.** The title hints, the lair's "Rest as long as you like..." line and "SPACE / tap to skip" are 9 logical px, "M: mute" 8: about 6.5 and 5.8 CSS px at 844 x 390. Hard to read on a phone.
4. **"M: mute" shows on touch devices,** where there's no M key, wedged under the ▲ button (its 120 x 30 tap zone is partly under the button).
5. **The title's instructions are keyboard-only on phones:** "Arrows / WASD to move  SPACE / W / Up to jump..." with no word on the on-screen buttons.

Rough (worth a look; fix if the reviews agree):

- No "turn your phone sideways" notice in portrait: the 16:9 canvas just shrinks (the manifest's landscape lock only applies once installed).
- Music keeps playing when the tab or app is in the background (no `visibilitychange` handling); the game itself stops, since `requestAnimationFrame` stops and the frame time is capped at 0.05 s.
- A laptop with a touchscreen gets the touch buttons over the canvas too (`maxTouchPoints > 0`).
- Up and W don't start, continue or retry (only Space, Enter or a tap), though they jump.
- Shift+R on the title wipes the hoard at once, with no confirmation and no sign it happened.
- The Pages workflow is the older single-job one (gamegen now uses a two-job template); it works.

## Quirks that might be intended (kept at leeway little)

- **The cave pushes from the left.** The camera never waits; falling behind pins the dragon 4 px from the left edge and can shove him off a ledge into the lava (`updatePlayer`). The camera also speeds up when you run ahead of 55% of the screen.
- **One flap per jump.** The flap resets only on landing or respawn, not after a hurt bounce (`physStep`, `hurt`).
- **Losing up to 3 treasures when hurt:** the three most recently gathered, gone for good (not dropped to pick up again).
- **Lava while invulnerable is free:** it respawns you without costing a heart (`hurt`).
- **A heart lost to lava respawns you on screen,** dropped from 140 px above the first safe, spike-free ledge in view; spikes, fireballs and rocks bounce you up instead.
- **Fixed per-level seeds:** every cave at every depth is always the same layout (`mulberry32(9001 + n * 7919)`); a retry is the same cave again.
- **The endless loop one level deeper:** after Dwarven Deep, Ember Caverns again at Depth 2, faster, longer and with more hazards; difficulty tops out at the second loop's last cave, speed at 200 px/s, length keeps growing. Cave 1 at Depth 2+ may need the flap.
- **"Cave N" keeps counting:** the intro says "Cave 5" for Ember Caverns at Depth 2, while the HUD says "Ember Caverns (Depth 2)".
- **Hearts don't carry over or refill mid-cave:** three per cave, always.
- **Nothing from an unfinished cave is kept:** the hoard is saved only on reaching the lair.
- **No pause screen.** No pause key, no menu; the game just stops while hidden. The lair is the rest stop.
- **The cave intro runs the clock:** fireballs and moving ledges are already moving during the 1.6 s intro, while the dragon waits.
- **Rare treasure only on bonus ledges** that need a jump + flap to reach.
- **Moving ledges are never two in a row.**
- **Z also jumps** (undocumented).
- **Run and fly frames ping-pong** (frame 1 and 3 are the same picture).

## Kept as is

Everything not listed under "Clearly broken": every mechanic and number in `design/GAME_DESIGN.md`, every quirk above, every asset (`design/ASSETS.md`), the code's structure (one `game.js`, classic script), the title and lair layout, the Report a bug setup, the PWA, and the published address.
