const { chromium } = require('playwright');
(async () => {
  const [,, file, prefix, n] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('file://' + file, { waitUntil: 'load', timeout: 30000 }).catch(e=>console.log('goto', e.message));
  await p.waitForTimeout(3000);
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  console.log('height', h);
  const steps = parseInt(n||'10');
  for (let i = 0; i < steps; i++) {
    const y = Math.round(i * (h - 900) / (steps - 1));
    // scroll gradually to trigger animations
    await p.mouse.wheel(0, 0);
    await p.evaluate(y => window.scrollTo(0, y), y);
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `${prefix}-${String(i).padStart(2,'0')}.png` });
  }
  await b.close();
})();
