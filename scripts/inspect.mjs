// Visits every route, records console errors and horizontal overflow, and takes screenshots.
import { chromium } from '@playwright/test';
const out = process.argv[2] ?? '/tmp/shots';
const routes = ['', 'galaxy', 'domains', 'questions', 'q/dark-matter', 'q/collatz', 'unknowns', 'geography', 'ocean', 'cosmos', 'mathematics', 'simulator', 'domino', 'crossroads', 'gaps', 'datasets', 'builder', 'collections', 'methodology', 'sources', 'about', 'timelines'];
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [label, viewport] of [['m', { width: 390, height: 844 }], ['d', { width: 1366, height: 850 }]]) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  for (const r of routes) {
    errors.length = 0;
    await page.goto(`http://localhost:4173/#/${r}`);
    await page.waitForTimeout(r === '' || r === 'galaxy' ? 3000 : 800);
    const info = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - window.innerWidth, h1: document.querySelector('main h1')?.textContent, h: document.body.scrollHeight }));
    await page.screenshot({ path: `${out}/${label}-${r.replaceAll('/', '_') || 'home'}.png` });
    console.log(label, r || 'home', JSON.stringify(info), errors.filter(e => !/GPU stall|swiftshader/i.test(e)).slice(0, 3).join(' | '));
  }
  await page.close();
}
await browser.close();
