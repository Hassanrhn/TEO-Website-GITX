const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('file:///home/user/TEO-Website-GITX/preview/teo-v1-preview.html'); await p.waitForTimeout(3500);
await p.evaluate(() => { window.__lt = []; new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push([Math.round(e.duration), Math.round(scrollY)]))).observe({ type: 'longtask', buffered: false });
  window.__f = []; let last = 0; const f = t => { if (last) window.__f.push([t - last, Math.round(scrollY)]); last = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
await p.mouse.move(700, 450);
for (let i = 0; i < 110; i++) { await p.mouse.wheel(0, 120); await p.waitForTimeout(45); }
await p.waitForTimeout(1500);
const r = await p.evaluate(() => { const f = window.__f.map(x => x[0]); f.sort((a, b) => a - b); const slow = window.__f.filter(x => x[0] > 40); 
  const bucket = {}; slow.forEach(([d, y]) => { const s = [...document.querySelectorAll('section,footer')].find(e => e.offsetTop <= y + innerHeight / 2 && e.offsetTop + e.offsetHeight > y + innerHeight / 2); const k = s ? s.id || s.className : '?'; bucket[k] = (bucket[k] || 0) + 1; });
  return { frames: f.length, p50: f[f.length >> 1].toFixed(1), p90: f[Math.floor(f.length * .9)].toFixed(1), slowBySection: bucket, longtasks: window.__lt.slice(0, 20) }; });
console.log(JSON.stringify(r)); await b.close(); })();
