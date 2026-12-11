# Hoard Hopper

## Requests

1. The original request (quoted in the README's "How it was made"):

   > Can you test each skill. Make a dragon with a transparent background, a dragon flying, and a dragon roaring sound, and a pixel dragon that hops through platforms in a continuously scrolling cave. He can gather treasure on some platfoms and there's probably lava and spikes and at the end of each level he stashes what he gathered to build a pile of gold. He can lay in it for as long as he likes before startig the next level. The pile of gold/treasure should get impressive over time. The level should have music and there should be at least 3-4 caves. Make the graphics and sound and whatnot and let me know when it's playable. Serve the page locally but keep in mind we'll probably serve it via GitHub pages or something. Assume it's fine to use $20 of budget across the keys. Report when I try it.

2. (follow-up, quoted in the README) make sure every cave was fully playable: harder as you go, with better treasure, but never too frustrating.

3. (2026-12-09)

   > /gamegen:gamegen --finish ./hoardhopper --in-place --leeway little --share-design --mockups 0 --art-sheet --walkthrough --trailer --feedback --publish

   Plan approval: "yes"

4. (2026-12-11)

   > --gamepad

   In the owner's words: "Do --gamepad everywhere"

From: zeveck/hoardhopper (a local clone), finish in place on branch gamegen-finish, leeway little

## Settings

- Platform: both
- Target: web
- 3D: no
- Scope: small (four caves, one loop)
- Budget: $20 (none planned)
- Rounds: 2
- Share design: page, mockups 0
- Plans page: yes (GAMEGEN_PLANS=synapticnoise.com/plans)
- Art sheet: yes
- Walkthrough: yes
- Trailer: yes (ffmpeg 5.1.9 ok)
- Gamepad: yes
- Feedback: on (already in the game: title and OUCH! screens, Ctrl+Shift+F)
- Publish: yes, at the end; address https://hoardhopper.synapticnoise.com (repo zeveck/hoardhopper, public; Pages from gamegen-style workflow)
- Gallery: zeveck/synapticnoise
- Making-of: on
- Credit: Rich Conlan (GAMEGEN_CREDIT)
- ElevenLabs tier: creator

## Available

- Keys: openai, gemini, elevenlabs ok
- Tools: node, python3 + Pillow, playwright-cli, ffmpeg

## Phases

- [x] Preflight
- [x] Survey + plan approved
- [x] Records: STATUS, BRIEF, GAME_DESIGN, ORIGINAL, ASSETS written; .gitignore and .gitattributes brought up to date
- [x] 3 Design review: 1 round (player, builder, art and sound), converged; decisions in GAME_DESIGN.md, log in REVIEW_LOG.md
- [x] Share design + plans card: design shared at https://synapticnoise.com/plans/hoard-hopper/ (as a page, no mock pictures); plans card added at https://synapticnoise.com/plans/ (status Published, Play + Design links; the Plan link to the repo's design/ folder is added once design/ is on main, at publish)
- [x] 4 Assets: none made (the art and sound review found no gap); all original
- [x] 5 Build (test hook + bot + recorded solutions; clearly-broken fixes): `window.__game` hook; `design/solutions/solve.mjs` found zero-hurt runs for levels 0-4 with the game's own code, replayed by real keys in Chromium bit-for-bit; the phone and other fixes from the review (mute tap, speaker button, cave-only touch buttons in gutters or over the lava, 12 px text, portrait notice, sleep when hidden, Shift+R confirm, Up/W to start); mechanics and levels unchanged
- [x] 6 Play-test: `design/solutions/playtest.mjs` at 1280x720 and 844x390, 852x393, 667x375 (touch): every screen, real keys/clicks/touches, OUCH! and Report a bug, hoard stages, portrait, hide; all checks pass, no console errors; offline and update pass on a stamped copy (`sw-check.mjs`); screenshots in design/screenshots/finish/ (3 curated in git)
- [x] 7 Final review: playtester + bug hunter (no must-fix); fixes c21c1f5 (readable title/lair/OUCH! text, safe-area insets, page-wide taps)
- [x] 8 Polish: fresh polish reviewer (1 must-fix: phone text size); fixes d48440d
- [x] Art sheet: https://synapticnoise.com/plans/hoard-hopper/art/ (linked from the plans card and the design page; manifest and build script in .gamegen/art-sheet/, not in git)
- [x] Walkthrough: https://synapticnoise.com/plans/hoard-hopper/walkthrough/ (one run from New Game through the four caves and Ember Caverns Depth 2, a lair visit after each, on the recorded routes by real keys; one OUCH! on purpose in the first try at Ember Caverns; 8 chapters, 33 pictures; linked from the plans card; manifest, run script, log and saves in .gamegen/walkthrough/, not in git)
- [x] Trailer: media/trailer.mp4, page: https://synapticnoise.com/plans/hoard-hopper/trailer/ (46.7 s, 1920x1080, real play with the game's own sound effects and its main theme, music-cave1, under the whole trailer; recorded with the test hook's __game.setMusic(false); on https://synapticnoise.com/trailers/ too)
- [x] 9 Wrap-up: README rewritten (play on desktop and phones, links to play, trailer, walkthrough, art sheet and design, an honest making-of, replaying the tests, credits), its 7 screenshots retaken at 1280x720; social card and page tags checked (unchanged); media/github-social.jpg (1280x640, from design/github-social.html); pages.yml now the two-job template with the same stamp step
- [x] Publish (2026-12-10): main fast-forwarded to gamegen-finish and pushed (deploy of e0d5925); live: no console errors, portrait notice shows, all five recorded runs pass on the live site by real keys (zero hurts) plus die/retry; plans card now "Finished with gamegen" with a Plan link, design page and walkthrough wording updated

## Change (2026-12-11): controller support (`--gamepad`)

- [x] Built: the whole game by controller, PlayStation names first (all in game/game.js, "controller"; the scheme is in GAME_DESIGN.md "Controls"). Play-tested with a pretend controller (PlayStation, Xbox and Nintendo names) at 1280x720, 844x390 and 667x375: every screen, and all five recorded runs by d-pad and stick, ending exactly where the keyboard's do. The same presses on a key and on the controller move the dragon identically at 30, 60, 75, 144 and 240 frames a second. Without a controller, every picture checked is identical except the title's "any button". Not yet tried with a real controller.
- [x] Published 2026-12-11.
