const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); 
for (const [tag, opt] of [['d', { viewport: { width: 1440, height: 900 } }], ['m', devices['iPhone 13']]]) {
const c = await b.newContext(opt); const p = await c.newPage();
await p.goto('file:///home/user/TEO-Website-GITX/preview/teo-v1-preview.html'); await p.waitForTimeout(700); await p.screenshot({ path: `r2/v6${tag}-pl.png` }); await p.waitForTimeout(2600);
for (const id of ['offerings', 'services', 'journey', 'facts']) { await p.evaluate(id => { const e = document.getElementById(id); scrollTo(0, e.offsetTop + (id==='offerings'? e.offsetHeight-innerHeight : 0)); }, id); await p.waitForTimeout(1600); await p.screenshot({ path: `r2/v6${tag}-${id}.png` }); }
if (tag === 'm') { const r = await p.evaluate(() => { const e = document.querySelector('.jr-cards'); e.scrollIntoView({block:'center'}); return null; }); await p.waitForTimeout(600);
  const box = await p.evaluate(() => { const e = document.querySelector('.jr-cards'), r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height, e.scrollWidth]; });
  await p.touchscreen.tap(10,10).catch(()=>{});
  await p.evaluate(() => document.querySelector('.jr-cards').scrollBy({ left: 300 })); await p.waitForTimeout(900); await p.screenshot({ path: `r2/v6m-rail.png` });
  console.log('rail', box, await p.evaluate(() => [document.querySelector('.jr-cards').scrollLeft, document.querySelector('.jc').getBoundingClientRect().left, document.querySelector('.jr-head .lab').getBoundingClientRect().left])); }
await c.close(); }
await b.close(); })();
