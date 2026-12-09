// Loads the game's own game.js in Node, with just enough of a browser around it
// (no drawing, no sound), so the solver runs the very same code as the game:
// the same fixed step, the same physics, the same key handlers.
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const GAME_JS = path.resolve(here, '../../game/game.js');
export const STEP = 1 / 120;
const source = fs.readFileSync(GAME_JS, 'utf8');
const script = new vm.Script(source, { filename: GAME_JS });

// Key names used in the recordings, as the browser's KeyboardEvent.code.
export const KEY_CODE = { ArrowRight: 'ArrowRight', ArrowLeft: 'ArrowLeft', Space: 'Space' };

export function loadGame() {
  const noop = () => {};
  const drawing = () => new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : drawing()), set: () => true, apply: () => drawing() });
  const listeners = {};
  const classList = { add: noop, remove: noop, toggle: noop, contains: () => false };
  const canvas = { getContext: () => drawing(), style: {}, addEventListener: noop, getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }), width: 960, height: 540 };
  const store = new Map();
  const g = {
    console, Math, JSON, Map, Set, Promise, Object, Array, Number, String, Boolean, Error, Proxy, Symbol, Float64Array, Uint8Array,
    setTimeout, clearTimeout,
    performance: { now: () => 0 },
    requestAnimationFrame: noop, cancelAnimationFrame: noop,
    innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1,
    navigator: { maxTouchPoints: 0, userAgent: 'node' },
    localStorage: { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    matchMedia: () => ({ matches: false, addEventListener: noop }),
    Image: class { set src(v) {} },
    fetch: () => new Promise(noop),
    document: {
      getElementById: id => (id === 'game' ? canvas : null),
      querySelectorAll: () => [], querySelector: () => null,
      createElement: () => ({ ...canvas, getContext: () => drawing() }),
      body: { classList }, documentElement: { classList },
      addEventListener: noop, hidden: false, visibilityState: 'visible', activeElement: null,
    },
    addEventListener: (type, fn) => { (listeners[type] ||= []).push(fn); },
    removeEventListener: noop,
  };
  g.window = g; g.self = g;
  const ctx = vm.createContext(g);
  script.runInContext(ctx);
  const run = code => vm.runInContext(code, ctx);
  const api = run(`({ fixedStep, scene: () => scene, level: () => level, player: () => player, stats,
    setKeys: k => { keys.left = !!k.left; keys.right = !!k.right; keys.jump = !!k.jump; jumpPressed = false; } })`);
  const hook = g.__game;
  const send = (type, code) => {
    const e = { type, code, key: code, shiftKey: false, ctrlKey: false, altKey: false, metaKey: false, repeat: false,
      preventDefault: noop, stopPropagation: noop, composedPath: () => [] };
    for (const fn of listeners[type] || []) fn(e);
  };
  return {
    hook,
    state: () => hook.state(),
    scene: api.scene,
    level: api.level,
    player: api.player,
    // one fixed step, exactly as the game's loop runs it
    step: () => api.fixedStep(STEP),
    keyDown: code => send('keydown', code),
    keyUp: code => send('keyup', code),
    // which keys are held, without pressing anything (for the solver's restore)
    setKeys: api.setKeys,
    run,
  };
}

// Plays a recording (events sorted by step) from the start of level n. Returns the end state.
export function playRecording(n, events, { maxSteps = 120 * 240, stopAtExit = true, onStep } = {}) {
  const G = loadGame();
  G.hook.goToLevel(n);
  let i = 0;
  for (let s = 0; s < maxSteps; s++) {
    while (i < events.length && events[i].step === s) { const e = events[i++]; (e.type === 'down' ? G.keyDown : G.keyUp)(e.key); }
    if (onStep && onStep(G, s) === false) break;
    const sc = G.scene();
    if (sc === 'fail' || (stopAtExit && sc === 'exit')) break;
    G.step();
  }
  return { G, state: G.state() };
}
