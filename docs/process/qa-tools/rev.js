const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const f = 'file:///home/user/TEO-Website-GITX/docs/process/review/instagram-journey-proposal.html';
  let c = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }); let p = await c.newPage();
  await p.goto(f); await p.waitForTimeout(1500); await p.screenshot({ path: '/home/user/TEO-Website-GITX/docs/process/review/instagram-journey-desktop.png', fullPage: true });
  c = await b.newContext(devices['iPhone 13']); p = await c.newPage();
  await p.goto(f); await p.waitForTimeout(1500); await p.screenshot({ path: '/home/user/TEO-Website-GITX/docs/process/review/instagram-journey-phone.png', fullPage: true });
  await b.close();
})();
