const { chromium, devices } = require('playwright');
const OUT = '/tmp/claude-0/s/019280038248/scratchpad/r2/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [tag, opt] of [['d', { viewport: { width: 1440, height: 900 } }], ['m', devices['iPhone 13']]]) {
    const ctx = await b.newContext(opt); const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto('file:///home/user/TEO-Website-GITX/preview/teo-v1-preview.html'); await p.waitForTimeout(3500);
    const shot = async n => p.screenshot({ path: OUT + tag + '-' + n + '.png' });
    await shot('00hero');
    await p.evaluate(() => scrollTo(0, innerHeight * .55)); await p.waitForTimeout(700); await shot('01herofade');
    const idea = await p.evaluate(() => { const e = document.querySelector('#idea'); return [e.offsetTop, e.offsetHeight]; });
    for (const f of [.1, .45, .7, .95]) { await p.evaluate(([t, h, f]) => scrollTo(0, t + (h - innerHeight) * f), [...idea, f]); await p.waitForTimeout(900); await shot('02idea-' + f); }
    const bx = await p.evaluate(() => { const a = document.querySelector('.wmap').getBoundingClientRect(), f = document.querySelector('.wm-frame').getBoundingClientRect(); const l = Math.max(a.left, f.left), t = Math.max(a.top, f.top), r = Math.min(a.right, f.right), btm = Math.min(a.bottom, f.bottom); return [l, t, r - l, btm - t]; });
    await p.mouse.click(bx[0] + bx[2] * .33, bx[1] + bx[3] * .68); await p.waitForTimeout(900); await shot('02idea-click1');
    await p.mouse.click(bx[0] + bx[2] * .56, bx[1] + bx[3] * .33); await p.waitForTimeout(900); await shot('02idea-click2');
    console.log(tag, 'tip', await p.evaluate(() => document.querySelector('.wm-tip').textContent));
    await p.evaluate(() => scrollTo(0, document.getElementById('facts').offsetTop - innerHeight * .1)); await p.waitForTimeout(900); await shot('04facts-mid');
    for (const f of [.4, .8, 1.0]) { await p.evaluate(f => scrollTo(0, innerHeight * f), f); await p.waitForTimeout(700); await shot('01gap-' + f); }
    for (const id of ['stake', 'journey', 'offerings', 'services', 'facts', 'protection', 'access', 'arrivals']) {
      await p.evaluate(id => { const e = document.getElementById(id); scrollTo(0, e.offsetTop + (id === 'stake' ? e.offsetHeight - innerHeight : 0) + (id === 'facts' ? innerHeight * .1 : 0)); }, id);
      await p.waitForTimeout(1400); await shot('03' + id);
    }
    await p.evaluate(() => scrollTo(0, document.getElementById('facts').offsetTop - innerHeight * .4)); await p.waitForTimeout(600); await shot('04facts-early');
    const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400);
    if (tag === 'd') { await p.mouse.move(700, 400); const ys = []; await p.mouse.wheel(0, 600); for (let i = 0; i < 8; i++) { await p.waitForTimeout(60); ys.push(await p.evaluate(() => Math.round(scrollY))); } console.log('wheel trace', ys.join(',')); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300); }
    await p.click('.hs-copy [data-board]'); await p.waitForTimeout(2500); await shot('05modal');
    console.log(tag, 'backdrop', await p.evaluate(() => { const c = getComputedStyle(document.querySelector('.gx-bg')); return c.backdropFilter + ' ' + c.backgroundColor; }));
    const mov = await p.evaluate(() => { const d = document.querySelector('.gx-d'), g = document.querySelector('.gx'); return [d.scrollWidth - d.clientWidth, g.scrollWidth - g.clientWidth]; });
    await p.fill('.gx input', 'GTX-2026'); await p.click('.gx button[type=submit]'); await p.waitForTimeout(2600); await shot('06modal-ok');
    const H = await p.evaluate(() => document.documentElement.scrollHeight / innerHeight);
    const cd = await p.evaluate(() => [document.querySelector('[data-countdown]').textContent, document.querySelector('.is-next .pill').textContent]);
    console.log(tag, 'screens', H.toFixed(2), 'page x-overflow', ov, 'modal x-overflow', mov, 'countdown', cd, 'errors', errs);
    await ctx.close();
  }
  await b.close();
})();
