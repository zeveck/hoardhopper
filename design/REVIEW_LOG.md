# Review log

## Design review round 1 (2026-12-09): finish in place, leeway little

- Player (sonnet): the clearly-broken list is right; should-fix: music in background tabs (+ held keys), portrait notice, touch buttons only in caves, Shift+R confirm; nice: pause, Up/W start, touch wording, multitouch test. Quirks all fine to keep.
- Builder (sonnet): must-fix: replay not deterministic (intro→play timing, key events vs steps) → hook with runUntil/snapshot and goToLevel snapping to play; the solver is the real work (search over physStep, zero hurts, levels 0–4); a touch-button layout rule; no mute on touch. Should: text can't just be bumped (monospace widths: min 12 and split lines); service worker update timing and keeping tests out of game/; keep the stamp step in the new workflow.
- Art and sound (sonnet): no must-fix or should-fix; no new art. Notes for the art sheet and trailer.

All folded into GAME_DESIGN.md "Decisions after design review round 1". Not taken: a pause screen and hiding touch buttons on touchscreen laptops (listed quirks, kept at leeway little); a controllerchange auto-reload (changes the first launch). Converged after one round: nothing must-fix or should-fix is left open.
