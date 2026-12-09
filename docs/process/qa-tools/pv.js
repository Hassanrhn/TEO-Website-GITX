const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const v of ['v1', 'v2']) {
    for (const [tag, opt] of [['d', { viewport: { width: 1440, height: 900 } }], ['m', devices['iPhone 13']]]) {
      const ctx = await b.newContext(opt); const p = await ctx.newPage();
      const errs = [], fails = [];
      p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
      p.on('requestfailed', r => fails.push(r.url().slice(0, 80)));
      await p.goto('file:///home/user/TEO-Website-GITX/preview/teo-' + v + '-preview.html');
      await p.waitForTimeout(3500);
      const H = await p.evaluate(() => document.documentElement.scrollHeight / innerHeight);
      const broken = await p.evaluate(() => [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src.slice(0, 40)));
      await p.screenshot({ path: `/tmp/claude-0/s/019280038248/scratchpad/pv/${v}-${tag}-0.png` });
      const n = v === 'v1' ? [3, 8, 13] : [1, 2, 3];
      for (const s of n) { await p.evaluate(y => scrollTo(0, y * innerHeight), s); await p.waitForTimeout(1500); await p.screenshot({ path: `/tmp/claude-0/s/019280038248/scratchpad/pv/${v}-${tag}-${s}.png` }); }
      const globe = await p.evaluate(() => document.documentElement.classList.contains('has-globe') || !!document.querySelector('.has-globe'));
      console.log(v, tag, 'screens', H.toFixed(2), 'errors', errs, 'failed', fails, 'broken imgs', broken, v === 'v2' ? 'globe ' + globe : '');
      await ctx.close();
    }
  }
  await b.close();
})();
