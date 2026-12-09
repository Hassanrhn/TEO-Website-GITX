const { chromium } = require('playwright');
(async () => {
  const [,, file, prefix, n, step] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('file://' + file, { waitUntil: 'load', timeout: 30000 }).catch(e=>console.log('goto', e.message));
  await p.waitForTimeout(3500);
  await p.mouse.move(720, 450);
  for (let i = 0; i < parseInt(n); i++) {
    await p.screenshot({ path: `${prefix}-${String(i).padStart(2,'0')}.png` });
    for (let k=0;k<6;k++){ await p.mouse.wheel(0, parseInt(step)/6); await p.waitForTimeout(120); }
    await p.waitForTimeout(1200);
  }
  await b.close();
})();
