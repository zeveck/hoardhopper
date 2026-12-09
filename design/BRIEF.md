# Hoard Hopper: brief

**The game in one sentence:** a little red pixel dragon hops across the ledges of four auto-scrolling lava caves, scooping up treasure, then flies home and pours it onto a pile of gold that grows more magnificent every trip.

**The feeling:** greedy, cozy delight. Tense, quick hops over lava in the caves; then a warm, slow reward in the lair, where the dragon naps on his gold for as long as the player likes.

**Who plays it, where, how long:** anyone, in a browser on a desktop or a phone held sideways (installable, works offline). A cave takes about 30 seconds running ahead, up to a minute and a half at the scroll's pace; a session is a few caves and a nap on the hoard. The hoard is saved, so people come back to make it bigger.

## What they asked for

From the original request (marked "loosely" where they offered it loosely):

- [x] "a dragon with a transparent background": the nanogen pixel dragon and the imagegen2 majestic dragon (`media/showcase/pixel-dragon.png`, `media/showcase/dragon.png`); every in-game dragon frame is a transparent PNG.
- [x] "a dragon flying": the four-frame fly loop (`game/assets/sprites/dragon/fly-*.png`), used in the air, on the title and climbing the pile.
- [x] "a dragon roaring sound": `game/assets/audio/dragon-roar.mp3`, played when you start from the title and when the hoard reaches a new stage.
- [x] "a pixel dragon that hops through platforms in a continuously scrolling cave": the camera scrolls on its own at a steady speed and pushes the dragon from the left; jump plus one wing-flap per jump.
- [x] "He can gather treasure on some platfoms": coins, rubies, emeralds, and goblets, crowns and chests on high bonus ledges.
- [x] "there's probably lava and spikes" (loosely): lava under every cave, spikes on wide ledges, plus leaping fireballs and falling stalactites.
- [x] "at the end of each level he stashes what he gathered to build a pile of gold": he runs into the lair and the haul flies onto the pile, piece by piece.
- [x] "He can lay in it for as long as he likes before startig the next level": he lounges on the pile, purring and snoring, until the player presses Space or taps.
- [x] "The pile of gold/treasure should get impressive over time": five pile pictures, from A Modest Stash to A Legendary Hoard, growing smoothly in between and swelling further after the last; a roar and banner at each new stage.
- [x] "The level should have music": a theme for each cave and a lullaby for the lair.
- [x] "at least 3-4 caves": four caves (Ember Caverns, Crystal Grotto, Fungal Hollow, Dwarven Deep), then an endless loop one level deeper.
- [x] "Make the graphics and sound and whatnot": all art and audio generated with nanogen, imagegen2, anim8gen and audiogen.
- [x] "Serve the page locally but keep in mind we'll probably serve it via GitHub pages": a plain static `game/` folder with relative paths, deployed by a GitHub Pages workflow to https://hoardhopper.synapticnoise.com.
- [x] "Assume it's fine to use $20 of budget across the keys": the original assets were made within it (exact cost not recorded); this finish plans no new assets.

From the follow-up:

- [ ] "make sure every cave was fully playable": the level generator checks every required jump with the real physics, with spare room (`canReach` in `game/game.js`). Not yet proven by a recorded run of each cave: this finish adds a bot and recorded solutions for all four caves and one deeper loop.
- [x] "harder as you go": each cave scrolls faster, is longer, has narrower ledges and wider gaps, and more hazards; the deeper loop raises it again.
- [x] "with better treasure": gem, bonus-ledge and crown/chest chances rise cave by cave (`LOOT` table).
- [ ] "but never too frustrating": three hearts per cave, lava respawns you on screen, the hoard is never lost, cave 1 never needs the flap, jumps get a margin. To be confirmed in play-test.

What the original clearly aimed at, beyond the words: phones as well as desktop (touch buttons, landscape PWA), a saved hoard between visits, and a finished, shareable page (social card, icons, Report a bug).
