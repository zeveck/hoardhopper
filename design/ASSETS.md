# Hoard Hopper: assets

Every asset is **original**: made before gamegen adopted the game, with the plugins the README's "How it was made" names (nanogen, imagegen2, anim8gen, audiogen), within the original's $20 budget. Their cost wasn't recorded, so it's **unknown** for each. This finish plans no new assets; anything added later goes at the bottom with its cost.

Tool attribution follows the README: **nanogen** made the pixel dragon, the four cave backdrops, the lair, the rock and brick textures, and every coin, gem, goblet, crown, chest, spike and stalactite; **imagegen2** made the five hoard stages, the majestic dragon, and every animation frame; **anim8gen** turned nanogen's dragon into the run, fly and lounge animations (imagegen2 drawing each pose); **audiogen** made all the music and sound. The icons and social card aren't covered by the README.

"Used in" names the code in `game/game.js` (or the file) that uses it. Sizes are pixels (or seconds) and file size.

## Images in the game

| ID | File | Size | Used in | Tool | Status | Cost |
|---|---|---|---|---|---|---|
| cave1 | `game/assets/bg/cave1.jpg` | 2546x1080, 408 KB | Ember Caverns backdrop (`CAVES[0].bg`, `drawBackground`) | nanogen | original | unknown |
| cave2 | `game/assets/bg/cave2.jpg` | 2546x1080, 449 KB | Crystal Grotto backdrop | nanogen | original | unknown |
| cave3 | `game/assets/bg/cave3.jpg` | 2546x1080, 391 KB | Fungal Hollow backdrop | nanogen | original | unknown |
| cave4 | `game/assets/bg/cave4.jpg` | 2546x1080, 312 KB | Dwarven Deep backdrop | nanogen | original | unknown |
| lair | `game/assets/bg/lair.jpg` | 1935x1080, 276 KB | title and lair backdrop (`drawTitle`, `drawLair`) | nanogen | original | unknown |
| rock1 | `game/assets/tiles/rock1.jpg` | 192x192, 22 KB | Ember Caverns ledges (`tilePattern`, `drawPlatforms`) | nanogen | original | unknown |
| rock2 | `game/assets/tiles/rock2.jpg` | 192x192, 20 KB | Crystal Grotto ledges | nanogen | original | unknown |
| rock3 | `game/assets/tiles/rock3.jpg` | 192x192, 19 KB | Fungal Hollow ledges | nanogen | original | unknown |
| rock4 | `game/assets/tiles/rock4.jpg` | 192x192, 19 KB | Dwarven Deep ledges (brick) | nanogen | original | unknown |
| coin | `game/assets/items/coin.png` | 160x155, 44 KB | coins (`TREASURE.coin`, `drawItem`), HUD bag icon, stash | nanogen | original | unknown |
| ruby | `game/assets/items/ruby.png` | 160x132, 22 KB | ruby treasure | nanogen | original | unknown |
| emerald | `game/assets/items/emerald.png` | 160x112, 29 KB | emerald treasure | nanogen | original | unknown |
| goblet | `game/assets/items/goblet.png` | 120x160, 30 KB | goblet (bonus ledges) | nanogen | original | unknown |
| crown | `game/assets/items/crown.png` | 160x109, 34 KB | crown (bonus ledges) | nanogen | original | unknown |
| chest | `game/assets/items/chest.png` | 160x124, 27 KB | chest (bonus ledges) | nanogen | original | unknown |
| spikes | `game/assets/items/spikes.png` | 160x81, 18 KB | spikes (`drawHazards`) | nanogen | original | unknown |
| stalactite | `game/assets/items/stalactite.png` | 100x160, 20 KB | falling stalactites (`drawHazards`) | nanogen | original | unknown |
| hoard1 | `game/assets/sprites/hoard1.png` | 616x206, 147 KB | pile, A Modest Stash (`pileGeom`, lair and title) | imagegen2 | original | unknown |
| hoard2 | `game/assets/sprites/hoard2.png` | 1000x491, 508 KB | pile, A Respectable Heap | imagegen2 | original | unknown |
| hoard3 | `game/assets/sprites/hoard3.png` | 1000x495, 536 KB | pile, A Glittering Mound | imagegen2 | original | unknown |
| hoard4 | `game/assets/sprites/hoard4.png` | 1000x530, 747 KB | pile, A Mountain of Gold | imagegen2 | original | unknown |
| hoard5 | `game/assets/sprites/hoard5.png` | 1000x536, 795 KB | pile, A Legendary Hoard | imagegen2 | original | unknown |
| run0-3 | `game/assets/sprites/dragon/run-0.png` .. `run-3.png` | 128x128 each, 13-14 KB | running and standing (`dragonFrame`; `run1` is the idle pose and the horizontal centre for every frame, `drawDragon`), lair walk-in | anim8gen (imagegen2 frames) | original | unknown |
| fly0-3 | `game/assets/sprites/dragon/fly-0.png` .. `fly-3.png` | 128x128 each, 10-11 KB | in the air (`dragonFrame`), title dragon, climbing the pile | anim8gen (imagegen2 frames) | original | unknown |
| lounge0-1 | `game/assets/sprites/dragon/lounge-0.png`, `lounge-1.png` | 128x128 each, 12-13 KB | napping on the hoard (`drawLair`, phase rest) | anim8gen (imagegen2 frames) | original | unknown |

The run and fly loops ping-pong: `run-1.png` and `run-3.png` are the same picture, as are `fly-1.png` and `fly-3.png`.

## Audio

| ID | File | Length, size | Used in | Tool | Status | Cost |
|---|---|---|---|---|---|---|
| music-cave1 | `game/assets/audio/music-cave1.mp3` | 75.0 s, 1.15 MB | Ember Caverns theme, looped (`playMusic`) | audiogen | original | unknown |
| music-cave2 | `game/assets/audio/music-cave2.mp3` | 75.0 s, 1.14 MB | Crystal Grotto theme | audiogen | original | unknown |
| music-cave3 | `game/assets/audio/music-cave3.mp3` | 75.0 s, 1.15 MB | Fungal Hollow theme | audiogen | original | unknown |
| music-cave4 | `game/assets/audio/music-cave4.mp3` | 75.1 s, 1.15 MB | Dwarven Deep theme | audiogen | original | unknown |
| music-lair | `game/assets/audio/music-lair.mp3` | 45.0 s, 704 KB | lair lullaby, also the title | audiogen | original | unknown |
| sfx-jump | `game/assets/audio/sfx-jump.mp3` | 0.5 s, 9 KB | jump (`updatePlayer`) | audiogen | original | unknown |
| sfx-flap | `game/assets/audio/sfx-flap.mp3` | 0.6 s, 10 KB | wing flap | audiogen | original | unknown |
| sfx-coin | `game/assets/audio/sfx-coin.mp3` | 0.5 s, 9 KB | coin pickup (random pitch), each piece in the stash | audiogen | original | unknown |
| sfx-gem | `game/assets/audio/sfx-gem.mp3` | 0.8 s, 14 KB | gems and better | audiogen | original | unknown |
| sfx-hurt | `game/assets/audio/sfx-hurt.mp3` | 0.7 s, 12 KB | hurt by spikes or rock (`hurt`) | audiogen | original | unknown |
| sfx-lava | `game/assets/audio/sfx-lava.mp3` | 1.0 s, 17 KB | hurt by lava or fireball | audiogen | original | unknown |
| sfx-complete | `game/assets/audio/sfx-complete.mp3` | 3.0 s, 48 KB | reaching the cave exit (`updateLevel`) | audiogen | original | unknown |
| sfx-stash | `game/assets/audio/sfx-stash.mp3` | 2.5 s, 40 KB | the stash finished (`updateLair`) | audiogen | original | unknown |
| sfx-purr | `game/assets/audio/sfx-purr.mp3` | 3.0 s, 48 KB | the napping dragon, every 9-15 s | audiogen | original | unknown |
| dragon-roar | `game/assets/audio/dragon-roar.mp3` | 3.0 s, 48 KB | starting from the title (`frame`), a new hoard stage (`updateLair`) | audiogen | original | unknown |

## Page, icons and font

| ID | File | Size | Used in | Tool | Status | Cost |
|---|---|---|---|---|---|---|
| favicon | `game/favicon.png` | 32x32, 3 KB | browser tab (`index.html`) | unknown (from the dragon art) | original | unknown |
| apple-touch-icon | `game/apple-touch-icon.png` | 180x180, 25 KB | iOS home screen | unknown (from the dragon art) | original | unknown |
| icon-192 | `game/icon-192.png` | 192x192, 26 KB | app icon (`manifest.webmanifest`) | unknown (from the dragon art) | original | unknown |
| icon-512 | `game/icon-512.png` | 512x512, 130 KB | app icon | unknown (from the dragon art) | original | unknown |
| icon-maskable-512 | `game/icon-maskable-512.png` | 512x512, 79 KB | maskable app icon | unknown (from the dragon art) | original | unknown |
| social-card | `game/social-card.jpg` | 1200x630, 211 KB | Open Graph and Twitter preview (`index.html`) | unknown (lair, pile and dragon art with the title) | original | unknown |
| font | `game/fonts/press-start-2p-latin.woff2` | 12 KB | all text (Press Start 2P, SIL OFL, `game/fonts/OFL.txt`) | bundled | original | free |
| gh-feedback | `game/vendor/gh-feedback.js` | 59 KB | the Report a bug form | bundled | original | free |

## README media (not in the game)

| ID | File | Size | Used in | Tool | Status | Cost |
|---|---|---|---|---|---|---|
| shot-title | `media/screenshots/title.png` | 960x540, 502 KB | README | screenshot | original | free |
| shot-ember | `media/screenshots/ember-caverns.png` | 960x540, 515 KB | README, the caves | screenshot | original | free |
| shot-crystal | `media/screenshots/crystal-grotto.png` | 960x540, 584 KB | README, the caves | screenshot | original | free |
| shot-fungal | `media/screenshots/fungal-hollow.png` | 960x540, 519 KB | README, the caves | screenshot | original | free |
| shot-dwarven | `media/screenshots/dwarven-deep.png` | 960x540, 481 KB | README, the caves | screenshot | original | free |
| shot-stash | `media/screenshots/stash.png` | 960x540, 649 KB | README, the hoard | screenshot | original | free |
| shot-hoard | `media/screenshots/hoard.png` | 960x540, 785 KB | README, the hoard | screenshot | original | free |
| pixel-dragon | `media/showcase/pixel-dragon.png` | 256x227, 65 KB | README, nanogen (the style anchor) | nanogen | original | unknown |
| dragon | `media/showcase/dragon.png` | 512x512, 356 KB | README, imagegen2 (the majestic dragon, the first test) | imagegen2 | original | unknown |
| dragon-fly-gif | `media/showcase/dragon-fly.gif` | 256x256, 26 KB | README, anim8gen | anim8gen | original | unknown (with the frames) |
| dragon-run-gif | `media/showcase/dragon-run.gif` | 256x256, 31 KB | README, anim8gen | anim8gen | original | unknown (with the frames) |
| dragon-lounge-gif | `media/showcase/dragon-lounge.gif` | 256x256, 14 KB | README, anim8gen | anim8gen | original | unknown (with the frames) |
| roar-showcase | `media/showcase/dragon-roar.mp3` | 3.0 s, 48 KB | README, audiogen (identical to the game's roar) | audiogen | original | unknown |

## Spending

| | |
|---|---|
| Original assets (before gamegen) | unknown, within the original $20 budget |
| This finish, planned | $0 (no new assets) |
| This finish, spent so far | $0 |
