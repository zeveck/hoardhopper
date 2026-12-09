// Finds a zero-hurt run through a cave with the game's own code (see game-node.mjs),
// and records it as key presses by fixed step: design/solutions/level-<n>.json.
//
//   node design/solutions/solve.mjs            levels 0-4, and the die-at-the-end test
//   node design/solutions/solve.mjs 2 3        just those levels
//   node design/solutions/solve.mjs --die      just the die-at-the-end recording
//
// The search: a beam over time. Every DECIDE steps each kept run tries each key state
// (left / right / neither, jump held or not; pressing jump again in the air is the flap,
// so jumps get any hold length and flaps any timing), runs the real fixed step, and is
// dropped the moment it's hurt. The best runs (furthest right, one per position and
// motion) go on. If every run dies, it goes back a little and searches wider.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadGame, playRecording } from './game-node.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DECIDE = 6;                // steps between decisions (50 ms)
const ACTIONS = [];
for (const dir of [1, 0, -1]) for (const jump of [false, true]) ACTIONS.push({ dir, jump });

function transitions(from, to, step) {
  const ev = [];
  const k = s => ({ right: s.dir === 1, left: s.dir === -1, jump: s.jump });
  const a = k(from), b = k(to);
  for (const [name, code] of [['right', 'ArrowRight'], ['left', 'ArrowLeft'], ['jump', 'Space']]) if (a[name] && !b[name]) ev.push({ step, type: 'up', key: code });
  for (const [name, code] of [['right', 'ArrowRight'], ['left', 'ArrowLeft'], ['jump', 'Space']]) if (!a[name] && b[name]) ev.push({ step, type: 'down', key: code });
  return ev;
}
const asKeys = s => ({ right: s.dir === 1, left: s.dir === -1, jump: s.jump });

function eventsOf(node) {
  const out = [];
  for (let n = node; n; n = n.parent) if (n.events.length) out.unshift(...n.events);
  return out;
}

function solve(n, { beam: B0 = 160, log = console.log } = {}) {
  const G = loadGame();
  G.hook.goToLevel(n);
  const endX = G.state().endX;
  const root = { snap: G.hook.snapshot(), keys: { dir: 0, jump: false }, parent: null, events: [], score: 0 };
  const layers = [[root]];
  let B = B0, k = 0, retries = 0, lastLog = 0;
  const t0 = Date.now();
  while (true) {
    const next = new Map();
    for (const node of layers[k]) {
      for (const a of ACTIONS) {
        G.hook.restore(node.snap);
        G.setKeys(asKeys(node.keys));
        const step = node.snap.step;
        const events = transitions(node.keys, a, step);
        for (const e of events) (e.type === 'down' ? G.keyDown : G.keyUp)(e.key);
        let done = false, hurt = false;
        for (let i = 0; i < DECIDE; i++) {
          G.step();
          const st = G.hook.state();
          if (st.hurts > 0 || st.scene === 'fail') { hurt = true; break; }
          if (st.scene === 'exit') { done = true; break; }
        }
        if (hurt) continue;
        const child = { snap: G.hook.snapshot(), keys: a, parent: node, events, score: 0 };
        if (done) {
          const s = G.hook.state();
          const evs = eventsOf(child);
          const held = asKeys(a);
          for (const [name, code] of [['right', 'ArrowRight'], ['left', 'ArrowLeft'], ['jump', 'Space']]) if (held[name]) evs.push({ step: s.step, type: 'up', key: code });
          log(`  level ${n}: reached the exit at step ${s.step} (${(s.step / 120).toFixed(1)} s), bag ${s.bagValue}, search ${((Date.now() - t0) / 1000).toFixed(1)} s`);
          return { events: evs, exitStep: s.step, bagValue: s.bagValue };
        }
        const P = child.snap.player;
        child.score = P.x + child.snap.bagValue * 0.3;
        const key = [Math.round(P.x / 4), Math.round(P.y / 4), P.onGround ? 1 : 0, P.canFlap ? 1 : 0, Math.round(P.vy / 60), a.jump ? 1 : 0].join(',');
        const had = next.get(key);
        if (!had || had.score < child.score) next.set(key, child);
      }
    }
    let kept = [...next.values()].sort((p, q) => q.score - p.score).slice(0, B);
    if (!kept.length) {
      // everyone got hurt: go back a little and search wider
      retries++;
      if (retries > 12) throw new Error(`level ${n}: no zero-hurt run found near x ${Math.round(layers[k][0].snap.player.x)}`);
      const back = Math.min(k, 10 * retries);
      B = Math.min(4000, B * 2);
      log(`  level ${n}: every run hurt at step ${layers[k][0].snap.step} (x ${Math.round(layers[k][0].snap.player.x)}); back ${back} decisions, beam ${B}`);
      layers.length = k - back + 1; k = k - back;
      if (!layers[k][0].snap) throw new Error('backtracked past the kept snapshots');
      continue;
    }
    layers.push(kept); k++;
    if (B > B0 && k % 40 === 0) B = Math.max(B0, B / 2);
    // forget old snapshots so memory stays small (keep enough to back up)
    if (k > 140) for (const node of layers[k - 140]) node.snap = null;
    const best = kept[0].snap;
    if (best.player.x - lastLog > 1500) { lastLog = best.player.x; log(`  level ${n}: x ${Math.round(best.player.x)} / ${Math.round(endX)}, step ${best.step}, beam ${kept.length}`); }
  }
}

function verify(n, events) {
  const a = playRecording(n, events).state, b = playRecording(n, events).state;
  const same = JSON.stringify(a) === JSON.stringify(b);
  return { ok: a.scene === 'exit' && a.hurts === 0 && same, state: a, same };
}

// The die-at-the-end test: play the level-0 solution most of the way, then let go of every key
// and get pushed into the lava until the hearts run out. Uses the latest moment that still dies.
function solveDie(sol) {
  const n = 0, events = sol.events;
  for (let cut = sol.exitStep - 120; cut > 0; cut -= 60) {
    const evs = events.filter(e => e.step < cut);
    const held = {};
    for (const e of evs) held[e.key] = e.type === 'down';
    for (const [key, down] of Object.entries(held)) if (down) evs.push({ step: cut, type: 'up', key });
    // then hold left (into the push), so the cave shoves the dragon off its ledge
    evs.push({ step: cut + 1, type: 'down', key: 'ArrowLeft' });
    const r = playRecording(n, evs, { maxSteps: cut + 120 * 40 });
    if (r.state.scene === 'fail') {
      const last = r.state.step;
      evs.push({ step: last, type: 'up', key: 'ArrowLeft' });
      return { level: n, cutStep: cut, failStep: last, events: evs, endX: r.state.endX, x: r.state.player.x, hurts: r.state.hurts };
    }
  }
  throw new Error('no die-at-the-end run found');
}

const args = process.argv.slice(2);
const onlyDie = args.includes('--die');
const levels = args.filter(a => /^\d+$/.test(a)).map(Number);
const todo = onlyDie ? [] : (levels.length ? levels : [0, 1, 2, 3, 4]);
for (const n of todo) {
  console.log(`level ${n}: solving...`);
  const t0 = Date.now();
  const sol = solve(n);
  const v = verify(n, sol.events);
  if (!v.ok) throw new Error(`level ${n}: the recording didn't replay cleanly: ${JSON.stringify(v.state)} same=${v.same}`);
  const out = { level: n, cave: v.state.cave, depth: v.state.depth, stepSeconds: 1 / 120,
    note: 'Key events by fixed step, from window.__game.goToLevel(n) (play at levelTime 0). Apply the events tagged s when state().step === s.',
    exitStep: sol.exitStep, seconds: +(sol.exitStep / 120).toFixed(2), hurts: v.state.hurts, bagValue: v.state.bagValue,
    endX: v.state.endX, solvedIn: +((Date.now() - t0) / 1000).toFixed(1), events: sol.events };
  fs.writeFileSync(path.join(here, `level-${n}.json`), JSON.stringify(out, null, 1) + '\n');
  console.log(`level ${n}: ok, ${sol.events.length} key events, exit at step ${sol.exitStep}, hurts 0, bag ${v.state.bagValue}, replayed twice the same`);
}
if (onlyDie || !levels.length) {
  const sol = JSON.parse(fs.readFileSync(path.join(here, 'level-0.json'), 'utf8'));
  const die = solveDie(sol);
  fs.writeFileSync(path.join(here, 'level-0-die.json'), JSON.stringify({ ...die,
    note: 'The level-0 solution until cutStep, then no keys but Left: pushed into the lava until OUCH! at failStep.' }, null, 1) + '\n');
  console.log(`die test: cut at step ${die.cutStep}, OUCH! at step ${die.failStep}, x ${Math.round(die.x)} of ${Math.round(die.endX)}`);
}
