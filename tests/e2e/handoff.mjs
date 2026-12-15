// Walkthrough of the "New assessment" hand-off. Simulates the AI app with a
// second tab, then returns to Mémo with the AI's reply on the clipboard.
// Usage: node tests/e2e/handoff.mjs [playwright module path] [screenshot dir]  (BASE env = app address)
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.argv[2] || 'playwright');
const SHOTS = process.argv[3] || '/tmp/memo-handoff-shots';
const BASE = process.env.BASE || 'http://localhost:4173/';
mkdirSync(SHOTS, { recursive: true });
const reply = 'Here is your assessment:\n\n```\n' + readFileSync(new URL('../fixtures/instruction-example.txt', import.meta.url), 'utf8').replace('Chapter 4 - Photosynthesis', 'Chapter 5 - Cells') + '```\n';

async function run(label, permissions) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, permissions });
  const page = await ctx.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(BASE);
  await page.waitForSelector('text=Pick your AI');
  for (let i = 0; i < 2; i++) await page.click('button:has-text("Next")');
  await page.click('button:has-text("Get started")');
  await page.click('a:has-text("New assessment")');
  await page.waitForSelector('.apps');
  await page.fill('.field input', '10 questions');
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${SHOTS}/${label}-1-create.png` });

  // Tap ChatGPT: Mémo copies the message and opens a new tab.
  const popupPromise = ctx.waitForEvent('page', { timeout: 4000 }).catch(() => null);
  await page.click('button.app:has-text("ChatGPT")');
  const popup = await popupPromise;
  console.log(`[${label}] opened:`, popup ? popup.url() : 'nothing (blocked)');
  if (permissions.includes('clipboard-read')) {
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    console.log(`[${label}] message copied:`, copied.startsWith('Create a self-test assessment'), copied.includes('My preferences: 10 questions'));
  }
  await page.waitForSelector('.next');
  await page.screenshot({ path: `${SHOTS}/${label}-2-copied.png` });

  // "In the AI app": the student copies the AI's reply, then comes back to Mémo.
  if (popup) await popup.close();
  await page.goto(BASE + '#/');
  await page.evaluate((t) => navigator.clipboard.writeText(t), reply);
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForTimeout(600);
  if (await page.isVisible('.return')) {
    console.log(`[${label}] banner shown, tapping Paste`);
    await page.screenshot({ path: `${SHOTS}/${label}-3-banner.png` });
    // On a phone, tapping Paste asks for permission; here the student "allows" it.
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.click('.return button:has-text("Paste")');
  }
  await page.waitForSelector('.dialog');
  console.log(`[${label}] dialog:`, (await page.textContent('.dialog')).replace(/\s+/g, ' ').trim());
  await page.screenshot({ path: `${SHOTS}/${label}-4-found.png` });
  await page.click('.dialog button[type="submit"]');
  await page.waitForSelector('.stats');
  console.log(`[${label}] imported and opened:`, await page.textContent('header h1'));
  await page.screenshot({ path: `${SHOTS}/${label}-5-outline.png` });

  // Coming back again with the same reply must not offer it a second time.
  await page.goto(BASE + '#/');
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await page.waitForTimeout(600);
  console.log(`[${label}] second return, dialog again:`, await page.isVisible('.dialog'), 'banner:', await page.isVisible('.return'));
  console.log(`[${label}]`, errors.length ? `ERRORS: ${errors.join(' | ')}` : 'no page errors');
  await browser.close();
}

await run('auto', ['clipboard-read', 'clipboard-write']); // Chrome after the student allowed clipboard access
await run('tap', ['clipboard-write']);                     // browsers that need a tap to read the clipboard
