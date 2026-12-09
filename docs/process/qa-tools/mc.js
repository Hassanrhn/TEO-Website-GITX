const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('file:///home/user/TEO-Website-GITX/preview/teo-v1-preview.html'); await p.waitForTimeout(3000);
await p.evaluate(() => { const e = document.querySelector('#idea'); scrollTo(0, e.offsetTop + (e.offsetHeight - innerHeight) * .95); }); await p.waitForTimeout(1500);
console.log(await p.evaluate(() => { const cv = document.querySelector('.wm-dots'), r = cv.getBoundingClientRect(), c = cv.getContext('2d'), d = c.getImageData(0, 0, cv.width, cv.height).data;
 let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 50) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
 const s = r.width / cv.width; const h = document.querySelector('.id-head').getBoundingClientRect(), st = document.querySelector('.id-stats').getBoundingClientRect();
 return { canvas: [r.left, r.top, r.right, r.bottom].map(Math.round), land: [r.left + x0 * s, r.top + y0 * s, r.left + x1 * s, r.top + y1 * s].map(Math.round), headBottom: Math.round(h.bottom), statsTop: Math.round(st.top), vw: innerWidth }; }));
await p.screenshot({ path: 'r2/mc.png' }); await b.close(); })();
