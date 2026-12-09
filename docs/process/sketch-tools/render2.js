const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const dsf = +(process.argv[2]||1);
  for (const [s,w] of [['overview',2000],['short',1600]]) {
    const p = await b.newPage({ viewport: { width: w, height: 1000 }, deviceScaleFactor: dsf });
    p.on('pageerror', e => console.log('ERR', s, e.message));
    await p.goto('file://' + __dirname + '/v2.html?sheet=' + s);
    await p.waitForSelector('body[data-ready]', {timeout:15000}); await p.waitForTimeout(300);
    await p.screenshot({ path: `v2-${s}.png`, fullPage: true });
    await p.close();
  }
  await b.close();
})();
