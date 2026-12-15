// End-to-end walkthrough in a phone-sized Chromium window.
// Usage: npm run build && npx vite preview --port 4173 & node tests/e2e/run.mjs [playwright module path] [screenshot dir]
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.argv[2] || 'playwright');
const SHOTS = process.argv[3] || '/tmp/memo-shots';
const BASE = process.env.BASE || 'http://localhost:4173/';
mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: 'light', permissions: ['clipboard-read', 'clipboard-write'] });
const page = await ctx.newPage();
page.setDefaultTimeout(6000);
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const shot = (n) => page.screenshot({ path: `${SHOTS}/${n}.png` });
const step = (s) => console.log('•', s);
const pause = (ms = 450) => page.waitForTimeout(ms);

await page.goto(BASE);
await page.waitForSelector('text=Pick your AI');
await pause(600);
await shot('01-welcome');
step('welcome shown');
for (let i = 0; i < 2; i++) await page.click('button:has-text("Next")');
await page.click('button:has-text("Get started")');
await pause();
await shot('02-home');
step('home with sample');

// Open the sample and start.
await page.click('text=Sample – Photosynthesis');
await page.waitForSelector('button:has-text("Start")');
await pause();
await shot('03-outline-new');
await page.click('button:has-text("Start")');
await page.waitForSelector('.qtext, .sentence');
await pause();
step('started attempt');

// Walk through every question in display order.
let walked = 0;
const seenTypes = new Set();
while (true) {
  await pause(350);
  const meta = (await page.textContent('.meta span:first-child')).trim();
  seenTypes.add(meta);
  console.log('  question type:', meta);
  if (meta === 'Multiple choice') {
    const opts = page.locator('.front .opt');
    const multi = (await page.textContent('.front .qhint')).includes('all');
    if (!multi && !seenTypes.has('mcq-wrong-done')) {
      // Answer wrong on purpose, check, then fix it.
      const texts = await opts.allTextContents();
      const wrongIdx = texts.findIndex((t) => /Mitochondrion|Nucleus|Cell wall/.test(t));
      await opts.nth(wrongIdx).click();
      await page.click('button:has-text("Check")');
      await pause(200);
      await shot('05-mcq-wrong');
      const right = texts.findIndex((t) => /Chloroplast/.test(t));
      await opts.nth(right).click();
      await page.click('button:has-text("Check")');
      await pause(300);
      await shot('06-mcq-correct');
      await page.click('button:has-text("Explain")');
      await pause(600);
      await shot('07-explain-flipped');
      await page.click('.back button:has-text("Back to question")');
      await pause(500);
      seenTypes.add('mcq-wrong-done');
    } else {
      const texts = await opts.allTextContents();
      for (let i = 0; i < texts.length; i++) if (/Carbon dioxide|Water|Chloroplast/.test(texts[i])) await opts.nth(i).click();
      await page.click('.tools button:has-text("Flag"), .icon-btn[aria-label="Flag"]').catch(() => undefined);
      await shot('04-mcq-multi');
    }
  } else if (meta === 'True or false') {
    const q = await page.textContent('.front .qtext');
    await page.click(`.front .opt:has-text("${/darkness/.test(q) ? 'False' : 'True'}")`);
    await shot('08-truefalse');
  } else if (meta === 'Match the following') {
    const pairs = { Chlorophyll: 'Green pigment', Stomata: 'Pores', Glucose: 'Sugar made' };
    for (const [l, r] of Object.entries(pairs)) {
      await page.click(`.front .col:first-child .item:has-text("${l}")`);
      await page.click(`.front .col:last-child .item:has-text("${r}")`);
    }
    await pause(300);
    await shot('09-match');
    await page.click('button:has-text("Check")');
    await pause(300);
  } else if (meta === 'Fill in the blanks') {
    const inputs = page.locator('.front .blank-input');
    await inputs.nth(0).fill('Photosynthesis');
    await inputs.nth(1).fill('sun light');
    await pause(400);
    await page.click('button:has-text("Check")');
    await pause(300);
    await shot('10-fill-typed-checked');
    if (await page.isVisible('button:has-text("Show answer")')) {
      await page.click('button:has-text("Show answer")');
      await pause(300);
      await shot('10b-fill-revealed');
    }
  } else if (meta === 'Name the following') {
    const q = await page.textContent('.front .qtext');
    await page.click(`.front .word:has-text("${/pigment/.test(q) ? 'Chlorophyll' : 'Carbon dioxide'}")`);
    await shot('11-name-bank');
  }
  walked++;
  if (await page.isVisible('.bottom button:has-text("Next")')) {
    await page.click('.bottom button:has-text("Next")');
  } else break;
}
step(`walked ${walked} questions; types: ${[...seenTypes].join(', ')}`);

// Reload mid-way: answers must persist.
await page.reload();
await page.waitForSelector('.qtext, .sentence');
await pause(600);
await page.click('.icon-btn[aria-label="Outline"]');
await page.waitForSelector('.stats');
await pause(400);
await shot('12-outline-progress');
const answered = await page.textContent('.stats div:first-child strong');
step(`after reload, answered = ${answered}`);

// Submit.
await page.click('.cta button:has-text("Submit")');
await page.click('.dialog button[type="submit"]');
await page.waitForSelector('.hero');
await pause(1200);
await shot('13-results');
const scoreText = await page.textContent('.hero p.muted');
step(`results: ${scoreText}`);

// Review a wrong one.
await page.click('.filters button:has-text("Wrong")');
await pause(300);
if (await page.locator('.qs a').count()) {
  await page.click('.qs a >> nth=0');
  await page.waitForSelector('.badge');
  await pause(500);
  await shot('14-review');
  await page.click('.icon-btn[aria-label="Outline"]');
  await page.waitForSelector('.hero');
}

// Practise again → new shuffle.
await page.click('button:has-text("Practise again")');
await page.waitForSelector('.qtext, .sentence');
await pause(400);
step('practise again started');

// Import the messy chat paste.
await page.goto(BASE + '#/import');
await page.waitForSelector('textarea');
await page.fill('textarea', readFileSync(new URL('../fixtures/chat-paste.txt', import.meta.url), 'utf8'));
await page.waitForSelector('.summary h2');
await pause(500);
await shot('15-import-problems');
await page.click('button:has-text("Save assessment")');
await page.waitForSelector('.stats');
await pause(400);
await shot('16-imported-outline');
step('imported messy paste');

// Instructions screen.
await page.goto(BASE + '#/instructions');
await page.waitForSelector('.steps');
await pause(300);
await shot('17-instructions');

// Delete → bin → restore.
await page.goto(BASE + '#/');
await page.waitForSelector('.list li');
await page.click('.list li >> nth=0 >> button[aria-label^="More actions"]');
await page.click('.dialog button:has-text("Delete")');
await pause(400);
await shot('18-deleted-toast');
await page.goto(BASE + '#/bin');
await page.waitForSelector('.list li');
await pause(300);
await shot('19-bin');
await page.click('.list li >> nth=0 >> button[aria-label^="Restore"]');
await pause(300);
step('bin restore ok');

// Offline: wait for the service worker, then go offline and reload.
await page.goto(BASE);
await page.evaluate(() => navigator.serviceWorker.ready);
await pause(1500);
await ctx.setOffline(true);
await page.reload();
await page.waitForSelector('.list li', { timeout: 8000 });
await page.click('.list li >> nth=0 >> .item');
await page.waitForSelector('.stats');
step('offline reload works');
await ctx.setOffline(false);

// Dark mode.
await page.goto(BASE + '#/settings');
await page.click('button:has-text("Dark")');
await pause(300);
await shot('20-settings-dark');
await page.goto(BASE);
await page.waitForSelector('.list li');
await pause(400);
await shot('21-home-dark');
await page.click('.list li >> nth=0 >> .item');
await page.click('.cta button >> nth=0');
await page.waitForSelector('.qtext, .sentence');
await pause(500);
await shot('22-question-dark');

console.log(errors.length ? `ERRORS:\n${errors.join('\n')}` : 'no page errors');
await browser.close();
