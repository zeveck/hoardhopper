# Hoard Hopper

*A little dragon with big ambitions.*

Hop through four scrolling caves, scoop up every coin, gem and crown you can reach, dodge the lava, spikes and falling rocks, then fly home and pile it all onto your hoard. Rest on your gold for as long as you like. Every trip makes the pile a little more magnificent.

**[▶ Play Hoard Hopper](https://hoardhopper.synapticnoise.com)** in your browser. No install, works on desktop and on phones (held sideways).

![Title screen](media/screenshots/title.png)

[![Watch the trailer](media/trailer.jpg)](https://synapticnoise.com/plans/hoard-hopper/trailer/)

Watch the [trailer](https://synapticnoise.com/plans/hoard-hopper/trailer/) (or the video file itself, [media/trailer.mp4](media/trailer.mp4)), follow a whole run in the [walkthrough](https://synapticnoise.com/plans/hoard-hopper/walkthrough/), see every picture in the game on the [art sheet](https://synapticnoise.com/plans/hoard-hopper/art/), or read the [design](https://synapticnoise.com/plans/hoard-hopper/).

## The caves

| | |
|---|---|
| ![Ember Caverns](media/screenshots/ember-caverns.png) **Ember Caverns.** Lava falls and leaping fireballs. | ![Crystal Grotto](media/screenshots/crystal-grotto.png) **Crystal Grotto.** Glittering gems and rocks that drop from the ceiling. |
| ![Fungal Hollow](media/screenshots/fungal-hollow.png) **Fungal Hollow.** Glowing mushrooms and moving ledges. | ![Dwarven Deep](media/screenshots/dwarven-deep.png) **Dwarven Deep.** Ancient halls with the richest treasure and the toughest hops. |

Each cave scrolls a little faster and hides better loot than the last. Finish all four and you head back in, one level deeper, where the caves get harder and the treasure keeps coming.

## The hoard

At the end of every cave, your dragon flies home and stashes the haul. The pile grows from *A Modest Stash* all the way to *A Legendary Hoard*, and keeps swelling after that. Your hoard is saved in your browser, so it's waiting for you next time.

| Stashing the haul | A legendary hoard |
|---|---|
| ![Stashing treasure](media/screenshots/stash.png) | ![Resting on a legendary hoard](media/screenshots/hoard.png) |

## How to play

- **Move:** arrow keys or A / D.
- **Jump:** Space, W or Up. Hold it for a higher jump. Press it again in the air to flap your wings once for a little extra lift.
- **Start, continue, try again:** Space, W, Up or Enter, or tap the game.
- **Mute:** M.
- **Reset your hoard:** Shift+R on the title screen. It asks first: press Shift+R again within 3 seconds to really start over.
- **With a controller:** plug in a PlayStation 5 controller (or an Xbox, Switch Pro or similar one), by USB or Bluetooth, and press any button. Move with the **left stick or d-pad**; **✕** jumps, flaps, starts and goes on; **Options** pauses; **Create** mutes; **△** twice on the title resets your hoard. It works best in Chrome or Edge. Your browser may stay silent until you press a key or click once.
- **On a phone,** hold it sideways (it asks you to turn it if you don't). In the caves, hold ◀ ▶ to move and tap ▲ to jump (▲ again in the air to flap); the buttons sit beside the game or over the lava, out of the way. Tap anywhere to start or go on. The speaker button under your treasure counter, top right, turns the sound on and off. On Android you can install it from Chrome's menu (**Install app**) to play full screen, even offline.
- **Found a bug?** Press Ctrl+Shift+F, or pick **Report a bug** on the title or OUCH! screen (you'll need a GitHub account).

You have three hearts per cave. Getting hurt shakes a little treasure loose, and if you run out of hearts you'll try that cave again. Don't worry: the hoard back home is always safe. There's no pause button (unless you're playing with a controller), but the game waits (and goes quiet) whenever you switch away from it.

## How it was made

Hoard Hopper was made by [Claude Code](https://claude.com/claude-code). Every picture, animation, song and sound effect was generated with four Claude Code plugins, [imagegen2](https://github.com/zeveck/imagegen2), [nanogen](https://github.com/zeveck/nanogen), [anim8gen](https://github.com/zeveck/anim8gen) and [audiogen](https://github.com/zeveck/audiogen), starting from this one request:

> Can you test each skill. Make a dragon with a transparent background, a dragon flying, and a dragon roaring sound, and a pixel dragon that hops through platforms in a continuously scrolling cave. He can gather treasure on some platfoms and there's probably lava and spikes and at the end of each level he stashes what he gathered to build a pile of gold. He can lay in it for as long as he likes before startig the next level. The pile of gold/treasure should get impressive over time. The level should have music and there should be at least 3-4 caves. Make the graphics and sound and whatnot and let me know when it's playable. Serve the page locally but keep in mind we'll probably serve it via GitHub pages or something. Assume it's fine to use $20 of budget across the keys. Report when I try it.

Partway through, one follow-up asked Claude to make sure every cave was fully playable: harder as you go, with better treasure, but never too frustrating. Claude Code planned the game, wrote the code, generated and reviewed the art and audio, and play-tested every cave before calling it done. That was the whole game, published and playable, before gamegen existed.

Here's what each plugin did.

### [nanogen](https://github.com/zeveck/nanogen): the world

<img src="media/showcase/pixel-dragon.png" alt="The pixel dragon hero" width="160" align="right">

nanogen creates images with Google's Gemini (Nano Banana). It designed the little red dragon himself, then painted all four cave backdrops and the cozy lair, the rock and brick textures for the platforms, and every coin, gem, goblet, crown, chest, spike and stalactite.

<br clear="right">

### [imagegen2](https://github.com/zeveck/imagegen2): the gold

<img src="media/showcase/dragon.png" alt="A majestic red-and-gold dragon" width="220" align="right">

imagegen2 creates images with OpenAI's GPT Image. It made the five stages of the treasure hoard, from a few scattered coins to a towering mountain of gold. It also drew the majestic dragon on the right, the very first test of the session, and every animation frame described below.

<br clear="right">

### [anim8gen](https://github.com/zeveck/anim8gen): the motion

<p>
<img src="media/showcase/dragon-fly.gif" alt="Dragon flying" width="200">
<img src="media/showcase/dragon-run.gif" alt="Dragon running" width="200">
<img src="media/showcase/dragon-lounge.gif" alt="Dragon lounging" width="200">
</p>

anim8gen turns a character into short sprite animations. Starting from nanogen's dragon, it had imagegen2 draw each pose, checked every frame to keep the dragon looking like himself, and lined the frames up into smooth loops: flapping his wings, trotting along the ledges, and snoozing happily on his gold.

### [audiogen](https://github.com/zeveck/audiogen): the sound

audiogen creates audio with ElevenLabs. It composed a theme for each cave and a lullaby for the lair, plus every sound in the game: jumps, wing flaps, coin chimes, gem sparkles, lava hisses, the pour of treasure onto the pile, a sleepy dragon purr, and one big **[dragon roar](media/showcase/dragon-roar.mp3)**.

### Finished with [gamegen](https://github.com/zeveck/gamegen)

Later, Hoard Hopper was finished with gamegen, Claude Code's game-making plugin, with this command:

> /gamegen:gamegen --finish ./hoardhopper --in-place --leeway little --share-design --mockups 0 --art-sheet --walkthrough --trailer --feedback --publish

"Leeway little" means gamegen kept the game as it was and fixed only what was clearly broken. It made no new art or sound; every picture, animation, song and sound above is the original's. It kept every mechanic, cave and number, and the original's quirks too (the cave pushing you along, one flap per jump, the same layout every time you play a cave, the endless loop one level deeper). What gamegen did:

- **Wrote down the game as it is,** in [`design/`](design/): what the original does, what works, what's rough ([ORIGINAL.md](design/ORIGINAL.md)), and the full design ([GAME_DESIGN.md](design/GAME_DESIGN.md)).
- **Reviewed the design** with three review agents (a player, a builder, and an art and sound reviewer), and wrote their decisions into the design.
- **Proved every cave can be finished.** It added a small test hook (`window.__game`) and a solver that runs the game's own code to find a run through each of the four caves, and Ember Caverns at Depth 2, **without getting hurt once**. Each run is recorded as key presses and replayed in a real browser with real keys, landing in exactly the same place.
- **Fixed the phone problems:** tapping "M: mute" no longer starts the game; phones get a speaker button instead; the touch buttons show only in the caves and moved off the play area (beside the game, or over the lava); no text is smaller than 12 pixels, and the title explains the touch buttons; a "Turn your phone sideways" notice; the music sleeps when you switch away. Also: Shift+R asks before wiping your hoard, and Up or W starts the game too.
- **Play-tested every screen** with real keys, clicks and touches on a computer and three phone sizes, plus playing offline and updating to a new version; then a final review and a round of polish (more readable text on the title, lair and OUCH! screens, room for phone notches, a more compact bug form).
- **Made the extras:** the shared [design page](https://synapticnoise.com/plans/hoard-hopper/), the [art sheet](https://synapticnoise.com/plans/hoard-hopper/art/), the [walkthrough](https://synapticnoise.com/plans/hoard-hopper/walkthrough/) (a whole run, cave by cave), and the [trailer](https://synapticnoise.com/plans/hoard-hopper/trailer/) (real play, with the game's own sounds and its main theme), and this page's fresh screenshots.

## Replaying the tests

Every cave has a recorded solution in [`design/solutions/`](design/solutions/), the proof it can be finished with zero hurts: `level-0.json` to `level-3.json` for the four caves, `level-4.json` for Ember Caverns at Depth 2, and `level-0-die.json` for the run that loses on purpose to check OUCH! and trying again. The browser scripts need Node and Playwright (`npm i -g playwright`, or Playwright's CLI) and the game served at http://127.0.0.1:8731/ (or pass `--url`):

    python3 -m http.server 8731 --bind 127.0.0.1 --directory game

- **`solve.mjs`** finds the zero-hurt runs, with no browser: it loads the game's own `game.js` in Node and searches over its real physics, then writes the `level-<n>.json` files. `node design/solutions/solve.mjs` does levels 0 to 4 and the die-at-the-end recording; `node design/solutions/solve.mjs 2 3` just those levels; `--die` just the die recording.
- **`replay.mjs`** replays the recordings in a real browser with real key presses, checks each cave ends with zero hurts in exactly the state the game's code reaches in Node, then dies at the end of a cave and checks OUCH! and trying again: `node design/solutions/replay.mjs [--levels 0,1,2,3,4] [--no-die] [--twice]`.
- **`playtest.mjs`** walks through every screen at one size with real keys, clicks or touches, prints its checks, and saves screenshots to `design/screenshots/finish/`: `node design/solutions/playtest.mjs --size 1280x720`, or for a phone `--size 844x390 --touch` (`--stages` adds each hoard stage).
- **`sw-check.mjs`** checks playing offline and updating, on a stamped copy of `game/` (as the Pages workflow stamps it): `cp -r game <copy>`, `node design/solutions/sw-check.mjs --stamp <copy> v1`, serve the copy, then `node design/solutions/sw-check.mjs --run <copy> http://127.0.0.1:<port>/`.

## Playing locally

Hoard Hopper is a plain web page with no build step. Serve the `game` folder with any static web server, for example:

    cd game
    python3 -m http.server 8000

then open http://localhost:8000.

## Credits

- Idea: Rich Conlan.
- Font: [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) by CodeMan38, under the SIL Open Font License 1.1 ([game/fonts/OFL.txt](game/fonts/OFL.txt)).
- The code is under the [MIT License](LICENSE).
