const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch();
for (const [t, o] of [['d', { viewport: { width: 1440, height: 900 } }], ['m', devices['iPhone 13']]]) {
const c = await b.newContext(o); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto('file:///home/user/TEO-Website-GITX/docs/pm/teo-v1-product-brief.html'); await p.waitForTimeout(800);
await p.screenshot({ path: `final/pm-${t}.png`, fullPage: true });
console.log(t, await p.evaluate(() => [document.documentElement.scrollHeight, document.documentElement.scrollWidth - innerWidth]), errs); await c.close(); }
await b.close(); })();
