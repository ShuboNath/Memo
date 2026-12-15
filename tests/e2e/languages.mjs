// Language walkthrough: picker, right-to-left Arabic, Chinese and Hindi screens,
// first-launch detection from the phone's language, and the AI language line.
// Usage: node tests/e2e/languages.mjs [playwright module path] [screenshot dir]   (BASE env = app address)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.argv[2] || 'playwright');
const SHOTS = process.argv[3] || '/tmp/memo-lang-shots';
const BASE = process.env.BASE || 'http://localhost:4173/';
mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch();
const errors = [];

async function newPage(locale) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await ctx.newPage();
  page.setDefaultTimeout(6000);
  page.on('pageerror', (e) => errors.push(e.message));
  return { ctx, page };
}
const shot = (page, n) => page.screenshot({ path: `${SHOTS}/${n}.png` });
const skipWelcome = async (page) => {
  await page.waitForSelector('.sheet .btn.primary');
  for (let i = 0; i < 3; i++) await page.click('.sheet .btn.primary');
  await page.waitForTimeout(400);
};
const pick = async (page, native) => {
  await page.click('header .icon-btn >> nth=0'); // the globe
  await page.waitForSelector('[role="radiogroup"]');
  await page.click(`.row:has-text("${native}")`);
  await page.click('.buttons .btn.primary');
  await page.waitForTimeout(500);
};

// 1. A phone set to Spanish opens Mémo in Spanish.
{
  const { ctx, page } = await newPage('es-ES');
  await page.goto(BASE);
  await page.waitForSelector('text=Consigue las instrucciones');
  console.log('• Spanish phone: welcome in Spanish, html lang =', await page.getAttribute('html', 'lang'));
  await ctx.close();
}

// 2. English phone: switch with the globe button.
const { ctx, page } = await newPage('en-US');
await page.goto(BASE);
await skipWelcome(page);
await page.click('header .icon-btn >> nth=0');
await page.waitForSelector('[role="radiogroup"]');
await page.click('.row:has-text("العربية")');
await shot(page, '01-picker');
await page.click('.buttons .btn.primary');
await page.waitForTimeout(600);
console.log('• Arabic: dir =', await page.getAttribute('html', 'dir'), '| title =', await page.textContent('h2.section-title'));
await shot(page, '02-home-ar');

await page.click('.list li >> nth=0 >> .item');
await page.waitForSelector('.stats');
await page.waitForTimeout(400);
await shot(page, '03-outline-ar');
await page.click('.cta .btn.primary');
await page.waitForSelector('.qtext');
await page.waitForTimeout(500);
await shot(page, '04-question-ar');
// Go to the matching question.
for (let i = 0; i < 8; i++) {
  if ((await page.textContent('.meta span:first-child')).includes('صِل')) break;
  await page.click('.bottom .btn.primary');
  await page.waitForTimeout(350);
}
await page.click('.front .col:first-child .item >> nth=0');
await page.click('.front .col:last-child .item >> nth=1');
await page.waitForTimeout(300);
await shot(page, '05-match-ar');

// Instructions in Arabic: the AI is asked for Arabic.
await page.goto(BASE + '#/instructions');
await page.waitForSelector('.steps');
await page.click('.two .btn >> nth=0'); // Copy
await page.waitForTimeout(300);
const copied = await page.evaluate(() => navigator.clipboard.readText());
console.log('• AI language line:', copied.split('\n')[0]);
await page.waitForTimeout(300);
await shot(page, '06-instructions-ar');

// Chinese and Hindi.
await page.goto(BASE + '#/');
await page.waitForSelector('.list li');
await pick(page, '中文');
console.log('• Chinese: dir =', await page.getAttribute('html', 'dir'), '| title =', await page.textContent('h2.section-title'));
await shot(page, '07-home-zh');
await page.goto(BASE + '#/settings');
await page.waitForTimeout(400);
await shot(page, '08-settings-zh');
await page.goto(BASE + '#/');
await page.waitForSelector('.list li');
await pick(page, 'हिन्दी');
await page.click('.list li >> nth=0 >> .item');
await page.waitForSelector('.stats');
await page.click('.cta .btn.primary');
await page.waitForSelector('.qtext');
await page.waitForTimeout(400);
await shot(page, '09-question-hi');

// The choice is remembered, and switching works offline.
await page.evaluate(() => navigator.serviceWorker.ready);
await page.waitForTimeout(1200);
await ctx.setOffline(true);
await page.goto(BASE + '#/');
await page.reload();
await page.waitForSelector('.list li');
console.log('• after offline reload, still Hindi:', await page.getAttribute('html', 'lang'));
await pick(page, 'Українська');
console.log('• switched to Ukrainian offline:', await page.textContent('h2.section-title'));
await ctx.setOffline(false);

console.log(errors.length ? `ERRORS:\n${errors.join('\n')}` : 'no page errors');
await browser.close();
