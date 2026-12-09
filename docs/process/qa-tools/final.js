const { chromium, devices } = require('playwright');
const OUT = '/tmp/claude-0/s/019280038248/scratchpad/final/';
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [tag, opt] of [['desktop', { viewport: { width: 1440, height: 900 } }], ['mobile', devices['iPhone 13']]]) {
  const c = await b.newContext(opt); const p = await c.newPage();
  await p.goto('file:///home/user/TEO-Website-GITX/preview/teo-v1-preview.html'); await p.waitForTimeout(900);
  await p.screenshot({ path: OUT + tag + '-00-loader.png' }); await p.waitForTimeout(2800);
  await p.screenshot({ path: OUT + tag + '-01-hero.png' });
  const shots = [['02-idea', 'idea', .97], ['03-stake', 'stake', 1], ['04-journey', 'journey', 0], ['05-offerings', 'offerings', 0], ['06-services', 'services', 0], ['07-facts', 'facts', .12], ['08-protection', 'protection', 0], ['09-access', 'access', 0], ['10-footer', 'arrivals', 0]];
  for (const [n, id, f] of shots) {
    await p.evaluate(([id, f]) => { const e = document.getElementById(id); const pin = e.offsetHeight > innerHeight * 1.5 && (id === 'idea' || id === 'stake'); scrollTo(0, pin ? e.offsetTop + (e.offsetHeight - innerHeight) * f : e.offsetTop + innerHeight * f); }, [id, f]);
    await p.waitForTimeout(1800); await p.screenshot({ path: OUT + tag + '-' + n + '.png' });
  }
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500);
  await p.click('.hs-copy [data-board]'); await p.waitForTimeout(2200); await p.screenshot({ path: OUT + tag + '-11-popup.png' });
  await p.fill('.gx input', 'GTX-2026'); await p.click('.gx button[type=submit]'); await p.waitForTimeout(2800); await p.screenshot({ path: OUT + tag + '-12-unlocked.png' });
  await c.close();
}
await b.close(); })();
