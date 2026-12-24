// Renders each .t block in thumbnails.html to out/<id>.png at 1920x1080.
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  fs.mkdirSync('out', { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 7300 }, deviceScaleFactor: 1.5 });
  await page.goto(`file://${process.cwd()}/thumbnails.html`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  for (const el of await page.locator('.t').all()) await el.screenshot({ path: `out/${await el.getAttribute('id')}.png` });
  await browser.close();
})();
