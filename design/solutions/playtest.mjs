// Play-test walk-through at one size, with real input (keys, mouse presses, touches),
// screenshots of every screen into design/screenshots/finish/, and checks printed as it goes.
//
//   node design/solutions/playtest.mjs --size 1280x720 [--touch] [--name desktop] [--url http://127.0.0.1:8731/] [--stages]
//
// The hook (window.__game) is only used to read state, start a cave and hold the fixed step.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, playEvents, startAt } from './browser-util.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const shots = path.resolve(here, '../screenshots/finish');
fs.mkdirSync(shots, { recursive: true });
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const URL_ = opt('--url', 'http://127.0.0.1:8731/');
const [VW, VH] = opt('--size', '1280x720').split('x').map(Number);
const TOUCH = args.includes('--touch');
const NAME = opt('--name', TOUCH ? `phone-${VW}x${VH}` : `desktop-${VW}x${VH}`);
const STAGES = args.includes('--stages');
const rec = n => JSON.parse(fs.readFileSync(path.join(here, `level-${n}.json`), 'utf8'));

const started = Date.now();
let fails = 0;
const log = s => console.log(`[${((Date.now() - started) / 1000).toFixed(0).padStart(4)} s] ${s}`);
const check = (ok, what) => { if (!ok) fails++; log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); return ok; };

const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const context = await browser.newContext({ viewport: { width: VW, height: VH }, hasTouch: TOUCH, isMobile: TOUCH, deviceScaleFactor: TOUCH ? 2 : 1 });
const page = await context.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('requestfailed', r => errors.push('request failed: ' + r.url()));
const state = () => page.evaluate(() => window.__game.state());
const shot = async name => { await page.screenshot({ path: path.join(shots, `${NAME}-${name}.png`) }); log(`     screenshot ${NAME}-${name}.png`); };
const waitScene = (scene, timeout = 15000) => page.waitForFunction(s => window.__game.state().scene === s, scene, { timeout });
const canvasBox = () => page.evaluate(() => { const r = document.getElementById('game').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
// a person's tap or click: down, a tenth of a second, up
let cdp = null;
async function press(x, y) {
  if (TOUCH) {
    cdp ||= await context.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] });
    await page.waitForTimeout(110);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else { await page.mouse.move(x, y); await page.mouse.down(); await page.waitForTimeout(110); await page.mouse.up(); }
}
const pressLogical = async (lx, ly) => { const b = await canvasBox(); await press(b.x + lx * b.w / 960, b.y + ly * b.h / 540); };
async function touchHold(points, ms) {
  cdp ||= await context.newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: points });
  await page.waitForTimeout(ms);
}
const touchEnd = async () => cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
const advance = async () => { if (TOUCH) await pressLogical(480, 300); else await page.keyboard.press('Space'); };
const rectOf = sel => page.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { x: r.left, y: r.top, w: r.width, h: r.height, shown: cs.display !== 'none' && !e.hidden && r.width > 0, opacity: +cs.opacity }; }, sel);

try {
  await page.goto(URL_);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await waitScene('title', 30000);
  await page.waitForTimeout(600);
  log(`${NAME}: ${VW}x${VH}${TOUCH ? ' touch' : ''}; touch class ${await page.evaluate(() => document.body.classList.contains('touch'))}`);
  await shot('title');
  // touch controls: hidden on the title; mute button only on touch
  check(!(await rectOf('#touch [data-k="jump"]')).shown, 'touch buttons hidden on the title');
  check((await rectOf('#mute-btn')).shown === TOUCH, `speaker button ${TOUCH ? 'shown' : 'hidden'} on the title`);

  // mute: tap/click it, the game must not start
  if (TOUCH) {
    const m = await rectOf('#mute-btn');
    check(m.w >= 44 && m.h >= 44, `speaker button ${m.w}x${m.h} CSS px`);
    await press(m.x + m.w / 2, m.y + m.h / 2); await page.waitForTimeout(300);
    let st = await state();
    check(st.muted && st.scene === 'title', `tap the speaker: muted ${st.muted}, still on ${st.scene}`);
    await shot('title-muted');
    await press(m.x + m.w / 2, m.y + m.h / 2); await page.waitForTimeout(300);
    st = await state();
    check(!st.muted && st.scene === 'title', `tap it again: muted ${st.muted}, still on ${st.scene}`);
  } else {
    await pressLogical(930, 528); await page.waitForTimeout(300);
    let st = await state();
    check(st.muted && st.scene === 'title', `click "M: mute": muted ${st.muted}, still on ${st.scene}`);
    await shot('title-muted');
    await page.keyboard.press('KeyM'); await page.waitForTimeout(200);
    st = await state();
    check(!st.muted, `M key: muted ${st.muted}`);
    const a = await page.evaluate(() => window.__game.audioState());
    check(a.context === 'running', `audio context ${a.context} after the first input`);
  }

  // start: Up (keyboard) or a tap
  if (TOUCH) await pressLogical(480, 300); else await page.keyboard.press('ArrowUp');
  await waitScene('intro', 5000).then(() => check(true, `${TOUCH ? 'tap' : 'Up'} starts the game`), () => check(false, 'start'));
  await page.waitForTimeout(500);
  await shot('intro');
  if (TOUCH) {
    const [l, r, j] = await Promise.all(['left', 'right', 'jump'].map(k => rectOf(`#touch [data-k="${k}"]`)));
    const c = await canvasBox(), side = c.x, s = c.h / 540;
    const gutter = side >= 64;
    const inLeft = b => b.x >= 0 && b.x + b.w <= side + 0.5, inRight = b => b.x >= c.x + c.w - 0.5 && b.x + b.w <= VW;
    const belowLedges = b => (b.y - c.y) / s >= 440;
    check(l.shown && r.shown && j.shown && l.w === 56 && j.w === 56, `touch buttons shown in the cave, 56 px (${l.w})`);
    if (gutter) check(inLeft(l) && inLeft(r) && inRight(j), `gutter ${side.toFixed(0)} px: ◀ ▶ in the left gutter, ▲ in the right, clear of the canvas`);
    else check(belowLedges(l) && belowLedges(r) && belowLedges(j) && l.opacity === 0.7, `no gutter (${side.toFixed(0)} px): overlay at opacity ${l.opacity}, tops at logical y ${((l.y - c.y) / s).toFixed(0)}, below every ledge top (440)`);
    log(`     buttons: ◀ ${JSON.stringify(l)} ▶ ${JSON.stringify(r)} ▲ ${JSON.stringify(j)} canvas ${JSON.stringify(c)}`);
  }
  await waitScene('play', 5000);
  // play with real input: hold right and jump (keys, or two fingers on the buttons)
  if (TOUCH) {
    const [r, j] = await Promise.all(['right', 'jump'].map(k => rectOf(`#touch [data-k="${k}"]`)));
    const rp = { x: r.x + r.w / 2, y: r.y + r.h / 2, id: 1 }, jp = { x: j.x + j.w / 2, y: j.y + j.h / 2, id: 2 };
    const x0 = (await state()).player.x;
    await touchHold([rp], 400);
    await touchHold([rp, jp], 180);
    const mid = await state();
    await shot('play-two-fingers');
    await touchHold([rp], 300);
    await touchEnd();
    await page.waitForTimeout(100);
    const st = await state();
    check(st.player.x > x0 + 100 && !mid.player.onGround, `hold ▶ then ▲ with a second finger: moved ${Math.round(st.player.x - x0)} px, in the air mid-jump ${!mid.player.onGround}`);
    check(!st.keys.right && !st.keys.jump, 'buttons released when the fingers lift');
  } else {
    const x0 = (await state()).player.x;
    await page.keyboard.down('ArrowRight'); await page.waitForTimeout(400);
    await page.keyboard.down('Space'); await page.waitForTimeout(150);
    const mid = await state();
    await page.keyboard.up('Space'); await page.waitForTimeout(400);
    await page.keyboard.up('ArrowRight');
    const st = await state();
    check(st.player.x > x0 + 100 && !mid.player.onGround, `keys: Right + Space moved ${Math.round(st.player.x - x0)} px and jumped`);
    await shot('play');
  }

  // every cave: a real-key replay to the middle, a screenshot, then on to the lair for the last one
  for (const n of [0, 1, 2, 3, 4]) {
    const r = rec(n), mid = Math.round(r.exitStep * 0.55);
    await startAt(page, n);
    await playEvents(page, r.events.filter(e => e.step < mid), { endStep: mid });
    const held = {}; r.events.filter(e => e.step < mid).forEach(e => held[e.key] = e.type === 'down');
    await page.waitForTimeout(150);
    await shot(`cave-${n}`);
    const st = await state();
    check(st.scene === 'play' && st.hurts === 0, `cave ${n} (${st.cave}${st.depth > 1 ? ' depth ' + st.depth : ''}) mid-way: x ${Math.round(st.player.x)}/${Math.round(st.endX)}, hurts ${st.hurts}`);
    if (n === 1 || n === 4) {
      await playEvents(page, r.events.filter(e => e.step >= mid), { endStep: r.exitStep });
      await page.evaluate(() => window.__game.resume());
      await page.waitForTimeout(700); await shot(`exit-${n}`);
      await waitScene('lair');
      await page.waitForTimeout(1500); await shot(`lair-stash-${n}`);
      await page.waitForFunction(() => window.__game.state().lair === 'rest', null, { timeout: 30000 });
      await page.waitForTimeout(1200); await shot(`lair-rest-${n}`);
      check(!(await rectOf('#touch [data-k="jump"]')).shown, 'touch buttons hidden in the lair');
    } else {
      for (const [k, d] of Object.entries(held)) if (d) await page.keyboard.up(k);
      await page.evaluate(() => window.__game.resume());
    }
  }
  // the lair: leave it (Up on keyboard, tap on touch) for the next cave
  if (TOUCH) await pressLogical(480, 300); else await page.keyboard.press('KeyW');
  await waitScene('intro', 5000).then(() => check(true, `${TOUCH ? 'tap' : 'W'} leaves the lair for the next cave`), () => check(false, 'leave the lair'));

  // hoard stages: the lair after a cave from each threshold (desktop, --stages)
  if (STAGES) {
    for (const [from, label] of [[1000, 'heap'], [6000, 'mound'], [14000, 'mountain'], [29000, 'legendary'], [99000, 'huge']]) {
      await page.evaluate(h => localStorage.setItem('hoard-hopper-save-v1', JSON.stringify({ hoard: h, level: 0, items: {} })), from);
      await page.reload(); await waitScene('title', 30000); await page.waitForTimeout(400);
      await shot(`title-hoard-${label}`);
      const r = rec(0);
      await startAt(page, 0);
      await playEvents(page, r.events, { endStep: r.exitStep });
      await page.evaluate(() => window.__game.resume());
      await waitScene('lair');
      await page.waitForFunction(() => window.__game.state().lair === 'climb' || window.__game.state().lair === 'rest', null, { timeout: 30000 });
      await page.waitForTimeout(500); await shot(`lair-stage-${label}`);
      const st = await state();
      log(`     hoard ${from} + ${r.bagValue} = ${st.hoard}, stage ${st.stage}`);
    }
  }

  // OUCH!: die near the end of cave 1, Report a bug opens and closes, retry with Up / tap
  const die = JSON.parse(fs.readFileSync(path.join(here, 'level-0-die.json'), 'utf8'));
  const hoard = (await state()).hoard;
  await startAt(page, 0);
  await playEvents(page, die.events.filter(e => e.step < die.failStep), { endStep: die.failStep });
  await page.evaluate(() => window.__game.resume());
  await waitScene('fail');
  await page.keyboard.up('ArrowLeft');
  await page.waitForTimeout(1100);
  await shot('ouch');
  const rb = await rectOf('#report-link');
  check(rb && rb.shown, 'Report a bug shown on OUCH!');
  await press(rb.x + rb.w / 2, rb.y + rb.h / 2);
  await page.waitForTimeout(1200);
  const open = await page.evaluate(() => { const f = document.getElementById('report'); return document.activeElement === f; });
  check(open, 'Report a bug opens the form');
  await shot('report-open');
  const frozen1 = await state(); await page.waitForTimeout(400); const frozen2 = await state();
  check(frozen1.scene === 'fail' && frozen2.scene === 'fail', 'the game waits while the form is open');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(700);
  let closed = await page.evaluate(() => document.activeElement !== document.getElementById('report'));
  if (!closed) {
    // close with the form's own close button, like a person would
    const btn = await page.evaluate(() => {
      const f = document.getElementById('report'), root = f.shadowRoot || f;
      const b = [...root.querySelectorAll('button')].find(b => /close|cancel|×|✕/i.test(b.textContent + (b.getAttribute('aria-label') || '')));
      if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, label: b.textContent.trim() || b.getAttribute('aria-label') };
    });
    if (btn) { await press(btn.x, btn.y); await page.waitForTimeout(700); }
    closed = await page.evaluate(() => document.activeElement !== document.getElementById('report'));
    log(`     closed with the form's button ${btn && btn.label}`);
  }
  check(closed, 'the form closes');
  await page.mouse.move(1, 1);
  await page.waitForTimeout(600);
  await shot('ouch-after-report');
  if (TOUCH) await pressLogical(480, 200); else await page.keyboard.press('ArrowUp');
  await waitScene('intro', 5000).then(() => check(true, `${TOUCH ? 'tap' : 'Up'} retries after OUCH!`), () => check(false, 'retry'));
  const again = await state();
  check(again.level === 0 && again.player.hearts === 3 && again.bagValue === 0 && again.hoard === hoard, `retry: cave ${again.level + 1}, hearts ${again.player.hearts}, bag ${again.bagValue}, hoard kept ${again.hoard === hoard}`);

  // backgrounded: hold a key, switch away, come back: nothing held, sound suspended while away
  await waitScene('play', 5000);
  if (TOUCH) {
    const r = await rectOf('#touch [data-k="right"]');
    await touchHold([{ x: r.x + r.w / 2, y: r.y + r.h / 2, id: 1 }], 200);
  } else await page.keyboard.down('ArrowRight');
  const held = (await state()).keys.right;
  const other = await context.newPage();
  await other.goto('about:blank'); await other.bringToFront();
  await page.waitForTimeout(500);
  let away = await page.evaluate(() => ({ hidden: document.hidden, audio: window.__game.audioState().context, keys: window.__game.state().keys }));
  await page.bringToFront(); await other.close();
  let simulated = false;
  if (!away.hidden) {
    // headless Chromium never hides a page; send the browser's own events instead, as a real hide would
    simulated = true;
    away = await page.evaluate(async () => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      dispatchEvent(new Event('blur')); document.dispatchEvent(new Event('visibilitychange'));
      await new Promise(r => setTimeout(r, 400));
      return { hidden: document.hidden, audio: window.__game.audioState().context, keys: window.__game.state().keys };
    });
    await page.evaluate(async () => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); await new Promise(r => setTimeout(r, 300)); });
  }
  await page.waitForTimeout(500);
  const back = await page.evaluate(() => ({ hidden: document.hidden, audio: window.__game.audioState().context, keys: window.__game.state().keys }));
  if (TOUCH) await touchEnd(); else await page.keyboard.up('ArrowRight');
  check(held && !away.keys.right && !back.keys.right, `hide${simulated ? ' (simulated blur + visibilitychange)' : ''} while holding right: held ${held}; hidden: right ${away.keys.right}, back: right ${back.keys.right}`);
  check(away.audio === 'suspended' && back.audio === 'running', `audio while hidden ${away.audio}, back ${back.audio}`);

  // Shift+R on the title asks first (keyboards)
  if (!TOUCH) {
    await page.evaluate(() => localStorage.setItem('hoard-hopper-save-v1', JSON.stringify({ hoard: 4321, level: 2, items: {} })));
    await page.reload(); await waitScene('title', 30000); await page.waitForTimeout(400);
    await page.keyboard.press('Shift+KeyR'); await page.waitForTimeout(300);
    await shot('title-reset-ask');
    let st = await state();
    check(st.hoard === 4321, `Shift+R once: hoard still ${st.hoard}`);
    await page.waitForTimeout(3200);
    await page.keyboard.press('Shift+KeyR'); await page.waitForTimeout(300);
    st = await state();
    check(st.hoard === 4321, `Shift+R again after 3 s: asks again, hoard still ${st.hoard}`);
    await page.keyboard.press('Shift+KeyR'); await page.waitForTimeout(300);
    st = await state();
    await shot('title-reset-done');
    check(st.hoard === 0 && st.scene === 'title', `Shift+R twice within 3 s: hoard ${st.hoard}, still on ${st.scene}`);
  }

  // portrait (touch): the turn-sideways notice, and the game waits
  if (TOUCH) {
    await page.evaluate(() => { window.__game.goToLevel(0); });
    await page.waitForTimeout(300);
    await page.setViewportSize({ width: VH, height: VW });
    await page.waitForTimeout(400);
    const t1 = (await state()).levelTime; await page.waitForTimeout(500); const t2 = (await state()).levelTime;
    const turn = await rectOf('#turn');
    await shot('portrait');
    check(turn.shown && t1 === t2, `portrait: notice shown ${turn.shown}, game waits (levelTime ${t1.toFixed(2)} → ${t2.toFixed(2)})`);
    await page.setViewportSize({ width: VW, height: VH });
    await page.waitForTimeout(400);
    const t3 = (await state()).levelTime;
    check(!(await rectOf('#turn')).shown && t3 > t2, `sideways again: notice gone, game goes on (levelTime ${t3.toFixed(2)})`);
  }

  check(errors.length === 0, `console errors: ${errors.length ? errors.join(' | ') : 'none'}`);
} catch (e) {
  fails++; log(`FAIL (stopped): ${e.message.split('\n')[0]}`);
  await shot('stopped').catch(() => {});
} finally {
  await browser.close();
}
log(`${NAME}: ${fails ? fails + ' failed' : 'all checks passed'}`);
process.exit(fails ? 1 : 0);
