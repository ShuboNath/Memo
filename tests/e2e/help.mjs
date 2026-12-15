// Help screen walkthrough in English and Arabic.
// Usage: node tests/e2e/help.mjs [playwright module path] [screenshot dir]   (BASE env = app address)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.argv[2] || 'playwright');
const SHOTS = process.argv[3] || '/tmp/memo-help-shots'; mkdirSync(SHOTS, { recursive: true });
const BASE = process.env.BASE || 'http://localhost:4173/';
const browser = await chromium.launch();
const errors = [];
for (const locale of ['en-US', 'ar']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale });
  const page = await ctx.newPage(); page.setDefaultTimeout(6000);
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(BASE);
  await page.waitForSelector('.sheet .btn.primary');
  for (let i = 0; i < 2; i++) await page.click('.sheet .btn.primary');
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${SHOTS}/${locale}-welcome-last.png` });
  await page.click('.sheet .btn.primary'); await page.waitForTimeout(400);
  await page.click('header a[href="#/help"]');
  await page.waitForSelector('ol li');
  await page.waitForTimeout(400);
  const topics = await page.locator('main ol > li, .topics > li').count();
  console.log(locale, 'topic cards', topics, 'dir', await page.getAttribute('html', 'dir'));
  await page.screenshot({ path: `${SHOTS}/${locale}-help-top.png` });
  // open topic 6
  const heads = page.locator('button[aria-expanded]');
  console.log(locale, 'toggles', await heads.count());
  await heads.nth(5).click(); await page.waitForTimeout(500);
  await heads.nth(5).scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${SHOTS}/${locale}-help-topic6.png` });
  // instructions button
  await page.locator('a[href="#/instructions"]').first().click();
  await page.waitForTimeout(400);
  console.log(locale, 'after instructions button', page.url());
  await ctx.close();
}
console.log('page errors:', errors.length ? errors : 'none');
await browser.close();
