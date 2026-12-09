// Shared by replay.mjs and playtest.mjs: find Playwright, and play recorded key events
// into the game with real key presses between exactly-held fixed steps.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

export async function loadPlaywright() {
  try { return await import('playwright'); } catch {}
  const root = execSync('npm root -g').toString().trim();
  for (const p of [path.join(root, 'playwright'), path.join(root, '@playwright/cli/node_modules/playwright')]) {
    if (fs.existsSync(p)) return createRequire(import.meta.url)(p);
  }
  throw new Error('playwright not found (npm i -g playwright, or @playwright/cli)');
}

// For each recorded step s: runUntil(s), wait until the game holds there, then press or release.
export async function playEvents(page, events, { endStep, deadline = Infinity } = {}) {
  const groups = new Map();
  for (const e of events) { if (!groups.has(e.step)) groups.set(e.step, []); groups.get(e.step).push(e); }
  const holdAt = async s => {
    await page.evaluate(s => window.__game.runUntil(s), s);
    await page.waitForFunction(s => { const st = window.__game.state(); return st.step === s && st.paused; }, s, { timeout: 60000 });
  };
  for (const [s, evs] of [...groups.entries()].sort((a, b) => a[0] - b[0])) {
    if (Date.now() > deadline) throw new Error('time limit');
    await holdAt(s);
    for (const e of evs) await (e.type === 'down' ? page.keyboard.down(e.key) : page.keyboard.up(e.key));
  }
  if (endStep !== undefined) await holdAt(endStep);
}

export async function startAt(page, n) {
  await page.evaluate(n => { window.__game.pause(); window.__game.goToLevel(n); }, n);
}
