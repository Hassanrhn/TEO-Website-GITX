// usage: node sec.js <url> <out> <w> <h> <selector> [boardCode] [phoneDevice]
const { chromium, devices } = require('playwright');
(async () => {
  const [url, out, w, h, sel, code, dev] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = dev ? await b.newContext({ ...devices[dev] }) : await b.newContext({ viewport: { width: +w, height: +h } });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(3500);
  await p.evaluate(s => { const el = document.querySelector(s); window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + 30, behavior: 'instant' }); }, sel);
  await p.waitForTimeout(3200);
  if (code) { const inp = p.locator(sel + ' input[name=code]').first(); await inp.fill(code); await inp.press('Enter'); await p.waitForTimeout(code === 'X' ? 800 : 3500); }
  await p.screenshot({ path: out });
  console.log(errs.join('\n') || 'ok');
  await b.close();
})();
