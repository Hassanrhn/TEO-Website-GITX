const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: +(process.argv[2]||1) });
  p.on('console', m => console.log('console', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  for (const s of ['A','B','C']) {
    await p.goto('file://' + __dirname + '/sketch.html?sheet=' + s);
    await p.waitForSelector('body[data-ready]'); await p.waitForTimeout(300);
    await p.screenshot({ path: `sheet-${s}.png`, fullPage: true });
  }
  await b.close();
})();
