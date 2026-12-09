// Replays the recorded solutions in a real browser with real key presses, and the
// die-at-the-end → OUCH! → retry test.
//
//   node design/solutions/replay.mjs [--url http://127.0.0.1:8731/] [--levels 0,1,2,3,4] [--no-die] [--twice]
//
// Serve game/ first (python3 -m http.server <port> --bind 127.0.0.1 --directory game).
// For each level: window.__game.goToLevel(n) while paused, then for each recorded step s:
// runUntil(s), wait until the game holds at step s, press or release the keys with
// page.keyboard.down/up, and go on. The cave must end at the recorded step with zero hurts,
// in exactly the state the game's own code reaches in Node (game-node.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { playRecording } from './game-node.mjs';
import { loadPlaywright, playEvents as play, startAt } from './browser-util.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const URL_ = opt('--url', 'http://127.0.0.1:8731/');
const LEVELS = opt('--levels', '0,1,2,3,4').split(',').map(Number);
const DIE = !args.includes('--no-die');
const TWICE = args.includes('--twice');
const LIMIT_MS = 20 * 60 * 1000;

const started = Date.now();
const log = s => console.log(`[${((Date.now() - started) / 1000).toFixed(0).padStart(4)} s] ${s}`);
const playEvents = (page, events, o = {}) => play(page, events, { ...o, deadline: started + LIMIT_MS });

async function replayLevel(page, n) {
  const rec = JSON.parse(fs.readFileSync(path.join(here, `level-${n}.json`), 'utf8'));
  const expect = playRecording(n, rec.events).state;              // the game's own code, in Node
  const t0 = Date.now();
  await startAt(page, n);
  await playEvents(page, rec.events.filter(e => e.step < rec.exitStep));
  await page.evaluate(s => window.__game.runUntil(s), rec.exitStep - 1);
  await page.waitForFunction(s => window.__game.state().step === s && window.__game.state().paused, rec.exitStep - 1, { timeout: 60000 });
  const before = await page.evaluate(() => window.__game.state());
  await playEvents(page, rec.events.filter(e => e.step >= rec.exitStep), { endStep: rec.exitStep });
  const st = await page.evaluate(() => window.__game.state());
  await page.evaluate(() => window.__game.resume());
  const same = st.player.x === expect.player.x && st.player.y === expect.player.y && st.camX === expect.camX && st.bagValue === expect.bagValue;
  const ok = before.scene === 'play' && st.scene === 'exit' && st.hurts === 0 && st.step === rec.exitStep && same;
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  log(`level ${n} (${rec.cave}${rec.depth > 1 ? ', depth ' + rec.depth : ''}): ${ok ? 'PASS' : 'FAIL'}  exit at step ${st.step} (${(st.step / 120).toFixed(2)} s game time), hurts ${st.hurts}, bag ${st.bagValue}, hearts ${st.player.hearts}, matches Node ${same}, replay took ${secs} s`);
  if (!ok) log(`  browser ${JSON.stringify({ scene: st.scene, x: st.player.x, y: st.player.y, camX: st.camX, hurtLog: st.hurtLog })}\n  node    ${JSON.stringify({ scene: expect.scene, x: expect.player.x, y: expect.player.y, camX: expect.camX })}`);
  // let the dragon run into the lair, so the cave is really over
  await page.waitForFunction(() => window.__game.state().scene === 'lair', null, { timeout: 10000 });
  return ok;
}

async function dieTest(page) {
  const rec = JSON.parse(fs.readFileSync(path.join(here, 'level-0-die.json'), 'utf8'));
  const hoard = (await page.evaluate(() => window.__game.state())).hoard;
  await startAt(page, rec.level);
  await playEvents(page, rec.events.filter(e => e.step < rec.failStep), { endStep: rec.failStep });
  await page.evaluate(() => window.__game.resume());
  await page.waitForFunction(() => window.__game.state().scene === 'fail', null, { timeout: 10000 });
  for (const e of rec.events.filter(e => e.step >= rec.failStep)) await page.keyboard.up(e.key);
  const dead = await page.evaluate(() => window.__game.state());
  await page.waitForTimeout(1000);
  const reportShown = await page.evaluate(() => { const b = document.getElementById('report-link'); return !!b && !b.hidden; });
  await page.keyboard.press('Space');
  await page.waitForFunction(() => window.__game.state().scene === 'intro', null, { timeout: 5000 });
  const again = await page.evaluate(() => window.__game.state());
  const ok = dead.scene === 'fail' && dead.player.hearts === 0 && dead.player.x > rec.endX * 0.85
    && again.level === rec.level && again.player.hearts === 3 && again.bagValue === 0 && again.hurts === 0 && again.hoard === hoard && reportShown;
  log(`die at the end → OUCH! → retry: ${ok ? 'PASS' : 'FAIL'}  died at x ${Math.round(dead.player.x)} of ${Math.round(rec.endX)} (step ${dead.step}, hurts ${dead.hurts}: ${dead.hurtLog.map(h => h.kind).join(', ')}), Report a bug shown ${reportShown}; retry: cave ${again.level + 1} ${again.scene}, hearts ${again.player.hearts}, bag ${again.bagValue}, hoard ${again.hoard} (was ${hoard})`);
  return ok;
}

const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
let failures = 0, total = 0;
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(URL_);
  await page.waitForFunction(() => window.__game && window.__game.state().scene === 'title', null, { timeout: 30000 });
  log(`opened ${URL_}`);
  for (let round = 0; round < (TWICE ? 2 : 1); round++) {
    for (const n of LEVELS) {
      total++;
      if (!(await replayLevel(page, n))) { failures++; if (failures >= 3) throw new Error('3 failures, stopping'); }
    }
  }
  if (DIE) { total++; if (!(await dieTest(page))) failures++; }
  if (errors.length) { failures++; log(`console errors: ${errors.join(' | ')}`); } else log('no console errors');
} finally {
  await browser.close();
}
log(`${total - failures}/${total} passed`);
process.exit(failures ? 1 : 0);
