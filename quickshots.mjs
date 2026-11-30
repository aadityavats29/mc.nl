import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const OUT = '/tmp/quickshots'; mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const views = [
  ['home', '/', 3400], ['book', '/book', 800], ['cutcoach', '/treatments/cut-coach', 800],
  ['workshops', '/workshops', 800], ['althome', '/althome', 1500], ['contact', '/contact', 800],
  ['stylist', '/about/hairstylists', 800], ['philosophy', '/about/philosophy', 800],
];
for (const [id, url, wait] of views) {
  await page.goto('http://localhost:4321' + url, { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: 'astro-dev-toolbar{display:none !important}' });
  await page.waitForTimeout(wait);
  await page.evaluate(async () => { const h = document.body.scrollHeight; for (let y = 0; y < h; y += 700) { window.scrollTo({top:y,behavior:'instant'}); await new Promise(r=>setTimeout(r,30)); } window.scrollTo({top:0,behavior:'instant'}); });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/${id}.png`, fullPage: true });
  console.log('shot', id);
}
await browser.close();
