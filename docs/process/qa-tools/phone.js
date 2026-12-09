const { chromium, devices } = require('playwright');
(async () => {
  const [url, out, ys] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(4000);
  console.log('screens', await p.evaluate(() => (document.documentElement.scrollHeight / innerHeight).toFixed(2)));
  for (const y of ys.split(',')) { await p.evaluate(v => scrollTo({ top: v * innerHeight, behavior: 'instant' }), +y); await p.waitForTimeout(1400); await p.screenshot({ path: `${out}-${y}.png` }); }
  console.log(errs.join('\n') || 'ok'); await b.close();
})();
