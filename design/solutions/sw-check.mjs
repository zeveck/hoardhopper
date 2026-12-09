// Offline and update check for the service worker, on a stamped copy of game/ (as the Pages
// workflow stamps it). Not for game/ itself: it edits the copy.
//
//   1. cp -r game <copy>; node design/solutions/sw-check.mjs --stamp <copy> v1
//   2. serve <copy> (python3 -m http.server <port> --bind 127.0.0.1 --directory <copy>)
//   3. node design/solutions/sw-check.mjs --run <copy> http://127.0.0.1:<port>/
import fs from 'node:fs';
import path from 'node:path';
import { loadPlaywright } from './browser-util.mjs';

const args = process.argv.slice(2);
function stamp(dir, version) {
  const files = [];
  const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else files.push(path.relative(dir, p)); } };
  walk(dir);
  const list = files.filter(f => !['sw.js', 'robots.txt', 'sitemap.xml', 'social-card.jpg', 'OFL.txt'].includes(path.basename(f))).sort().map(f => `"${f}"`).join(',');
  const swPath = path.join(dir, 'sw.js');
  let sw = fs.readFileSync(swPath, 'utf8');
  sw = sw.replace(/const VERSION = '[^']*';/, `const VERSION = '${version}';`).replace(/const FILES = \[[^\]]*\];/, `const FILES = [${list}];`);
  fs.writeFileSync(swPath, sw);
  console.log(`stamped ${swPath}: VERSION ${version}, ${files.length} files`);
}

if (args[0] === '--stamp') { stamp(args[1], args[2]); process.exit(0); }
const [, dir, url] = args;
let fails = 0;
const check = (ok, what) => { if (!ok) fails++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  const swUrl = url + '?sw=1';
  const keys = () => page.evaluate(() => caches.keys());
  const title = () => page.waitForFunction(() => window.__game && window.__game.state().scene === 'title', null, { timeout: 30000 });
  await page.goto(swUrl); await title();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); await title();
  const controlled = await page.evaluate(() => !!navigator.serviceWorker.controller);
  check(controlled, 'the service worker controls the page after one reload');
  check((await keys()).includes('hoard-hopper-v1'), `cache: ${(await keys()).join(', ')}`);
  // offline: reload and play
  await context.setOffline(true);
  const failed = [];
  page.on('requestfailed', r => failed.push(r.url()));
  await page.reload(); await title();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.resolve('design/screenshots/finish/offline-title.png') });
  await page.keyboard.press('Space');
  await page.waitForFunction(() => window.__game.state().scene === 'play', null, { timeout: 5000 });
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(800); await page.keyboard.up('ArrowRight');
  const st = await page.evaluate(() => window.__game.state());
  const audio = await page.evaluate(() => window.__game.audioState());
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.resolve('design/screenshots/finish/offline-play.png') });
  check(st.scene === 'play' && st.player.x > 200, `offline: title, then playing cave 1 (x ${Math.round(st.player.x)}), music ${audio.music}`);
  check(failed.length === 0, `offline: no failed requests ${failed.length ? failed.join(' ') : ''}`);
  await context.setOffline(false);
  // an update: a new VERSION and a changed page
  stamp(dir, 'v2');
  const html = path.join(dir, 'index.html');
  fs.writeFileSync(html, fs.readFileSync(html, 'utf8').replace('</body>', '<!-- update-check-v2 -->\n</body>'));
  await page.reload(); await title();
  const first = await page.evaluate(() => document.documentElement.outerHTML.includes('update-check-v2'));
  // the new worker installs (caching every file) and takes over in the background
  const t0 = Date.now();
  for (let i = 0; i < 120; i++) {
    const k = await keys();
    if (k.length === 1 && k[0] === 'hoard-hopper-v2') break;
    await page.waitForTimeout(500);
  }
  console.log(`     new worker active after ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  await page.reload(); await title();
  const second = await page.evaluate(() => document.documentElement.outerHTML.includes('update-check-v2'));
  const after = await keys();
  check(second, `update: the new page on the launch after the update (first reload new ${first}, second reload new ${second})`);
  check(after.length === 1 && after[0] === 'hoard-hopper-v2', `update: old cache deleted, caches now ${after.join(', ')}`);
  check(errors.length === 0, `page errors: ${errors.length ? errors.join(' | ') : 'none'}`);
} finally {
  await browser.close();
}
console.log(fails ? `${fails} failed` : 'all service worker checks passed');
process.exit(fails ? 1 : 0);
