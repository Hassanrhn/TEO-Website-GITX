const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const c = await b.newContext(devices['iPhone 13']); const p = await c.newPage();
const errs=[]; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
await p.goto('file:///home/user/TEO-Website-GITX/preview/teo-v1-preview.html'); await p.waitForTimeout(600); await p.screenshot({ path: 'r2/g-pl.png' });
await p.waitForTimeout(2500);
const idea = await p.evaluate(() => { const e = document.querySelector('#idea'); return [e.offsetTop, e.offsetHeight]; });
for (const f of [0, .3, .55, .8, 1]) { await p.evaluate(([t, h, f]) => scrollTo(0, t + (h - innerHeight) * f), [...idea, f]); await p.waitForTimeout(1500); await p.screenshot({ path: 'r2/g-' + f + '.png' }); }
const r = await p.evaluate(() => { const r = document.querySelector('.wg-cv').getBoundingClientRect(); return [r.left, r.top, r.width]; });
await p.mouse.click(r[0] + r[2] * .55, r[1] + r[2] * .4); await p.waitForTimeout(800); await p.screenshot({ path: 'r2/g-tap.png' });
console.log('tip', await p.evaluate(() => document.querySelector('.wglobe .wm-tip').textContent), errs); await b.close(); })();
