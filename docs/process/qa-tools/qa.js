// usage: node qa.js <url> <outprefix> <w> <h> [scrollYs comma-separated as viewport multiples]
const { chromium } = require('playwright');
(async () => {
  const [url, out, w = 1440, h = 900, ys = '0'] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  const errs = [];
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.waitForTimeout(4200);
  const total = await p.evaluate(() => document.documentElement.scrollHeight / innerHeight);
  console.log('screens', total.toFixed(2));
  for (const y of ys.split(',')) {
    await p.evaluate(v => window.scrollTo({ top: v * innerHeight, behavior: 'instant' }), +y);
    await p.waitForTimeout(1300);
    await p.screenshot({ path: `${out}-${y}.png` });
  }
  console.log(errs.join('\n') || 'no console errors');
  await b.close();
})();
