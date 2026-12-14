/* =====================================================================
   TheBlock. — TEO investor landing · shared runtime
   Used by both scenarios (v1 full journey, v2 four-scroll).
   ===================================================================== */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp01 = t => Math.min(1, Math.max(0, t));
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PHONE = () => innerWidth < 810;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;

const PLANE = '<svg class="ic-plane" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.5 11.1 14 9.2 9.9 2.6a.9.9 0 0 0-.8-.4H7.8l1.9 7-5 .1-1.6-2.1H1.8l.9 4.8-.9 4.8h1.3l1.6-2.1 5 .1-1.9 7h1.3a.9.9 0 0 0 .8-.4L14 14.8l7.5-1.9a1 1 0 0 0 0-1.8Z"/></svg>';
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
const CLOSE = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 1l12 12M13 1 1 13"/></svg>';

/* ---------------- gate configuration ----------------
   mode:
     'demo'       any code of 4–32 letters/digits/dashes is accepted locally (for review)
     'redirect'   after the scan animation, go to teoUrl?code=CODE
     'wordpress'  post to the existing topup_unlock endpoint (only works when this page
                  is served from the-block.com, with a fresh nonce in TEO_GATE.nonce)
   Override by defining window.TEO_GATE before core.js loads. */
const CFG = Object.assign({
  mode: 'demo',
  teoUrl: 'https://the-block.com/teo/',
  ajaxUrl: 'https://the-block.com/wp-admin/admin-ajax.php',
  pageId: '164731',
  nonce: ''
}, window.TEO_GATE || {});

/* ---------------- pointer ---------------- */
const PTR = { x: -1e4, y: -1e4, on: false };
addEventListener('pointermove', e => { PTR.x = e.clientX; PTR.y = e.clientY; PTR.on = e.pointerType === 'mouse'; }, { passive: true });
document.addEventListener('pointerleave', () => { PTR.on = false; });

/* ---------------- starfield (TOC hero, flying through) ---------------- */
class Starfield {
  constructor(cv, pal) {
    this.cv = cv; this.ctx = cv.getContext('2d', { alpha: true });
    const N = PHONE() ? 260 : 520;
    this.st = Array.from({ length: N }, () => ({ x: (Math.random() * 2 - 1) * 1.2, y: (Math.random() * 2 - 1) * 1.2, z: Math.random(), c: pal === 'or' ? '#FF7A12' : (Math.random() < .1 ? '#FFD84D' : '#FFFFFF'), ph: Math.random() * 6.28, tw: .6 + Math.random() * 1.4 }));
    this.t = 0; this.mx = 0; this.my = 0; this.inf = 0; this.px = 0; this.py = 0; this.speed = 1;
    this.resize(); new ResizeObserver(() => this.resize()).observe(cv);
    let vis = true, raf = 0, last = 0;
    const frame = now => { raf = 0; const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now; this.draw(REDUCED ? 0 : dt); if (vis) raf = requestAnimationFrame(frame); };
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !raf) { last = 0; raf = requestAnimationFrame(frame); } }).observe(cv);
  }
  resize() { this.w = this.cv.clientWidth; this.h = this.cv.clientHeight; this.cv.width = Math.max(1, this.w); this.cv.height = Math.max(1, this.h); }
  draw(dt) {
    const { ctx, w, h } = this; ctx.clearRect(0, 0, w, h); this.t += dt;
    const rc = this.cv.getBoundingClientRect(), lx = PTR.x - rc.left, ly = PTR.y - rc.top, inside = PTR.on && !REDUCED && lx >= 0 && ly >= 0 && lx <= w && ly <= h;
    const k = 1 - Math.exp(-dt * 7); if (inside) { if (this.inf < .01) { this.mx = lx; this.my = ly; } this.mx += (lx - this.mx) * k; this.my += (ly - this.my) * k; }
    this.inf += ((inside ? 1 : 0) - this.inf) * (1 - Math.exp(-dt * (inside ? 4 : 2)));
    const tx = inside ? (this.mx - w / 2) * -.05 : 0, ty = inside ? (this.my - h * .42) * -.05 : 0; this.px += (tx - this.px) * k; this.py += (ty - this.py) * k;
    const cx = w / 2 + this.px, cy = h * .42 + this.py, sc = Math.max(w, h) * .09, R = Math.min(w, h) * .2, R2 = R * R, I = this.inf;
    for (const s of this.st) {
      s.z -= dt * .11 * this.speed; if (s.z <= .02) { s.x = (Math.random() * 2 - 1) * 1.2; s.y = (Math.random() * 2 - 1) * 1.2; s.z = 1; }
      let sx = cx + s.x / s.z * sc, sy = cy + s.y / s.z * sc;
      if (sx < -10 || sx > w + 10 || sy < -10 || sy > h + 10) { s.z = 1; continue; }
      const n = 1 - s.z; let r = .3 + n * n * 1.6, a = Math.min(.75, .15 + n * .9) * (.72 + .28 * Math.sin(this.t * s.tw * 2 + s.ph));
      if (I > .01) { const dx = sx - this.mx, dy = sy - this.my, d2 = dx * dx + dy * dy; if (d2 < R2 && d2 > .01) { const d = Math.sqrt(d2), f = 1 - d / R, p = f * f * 42 * I * (.5 + n); sx += dx / d * p; sy += dy / d * p; a = Math.min(1, a + f * .45 * I); r *= 1 + f * .6 * I; } }
      ctx.globalAlpha = a; ctx.fillStyle = s.c;
      if (r < .9) ctx.fillRect(sx - r, sy - r, r * 2, r * 2); else { ctx.beginPath(); ctx.arc(sx, sy, r, 0, 6.2832); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
}

/* ---------------- reveals ---------------- */
function reveals(root = document) {
  $$('.rv', root).forEach(el => {
    if (el.dataset.ready) return; el.dataset.ready = 1;
    const st = +(el.dataset.stagger || .06), base = +(el.dataset.delay || 0);
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(c => {
        if (c.nodeType === 3) {
          const parts = c.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            const s = document.createElement('span'); s.className = 'u'; s.textContent = p; s.style.setProperty('--d', (base + i++ * st).toFixed(2) + 's'); frag.appendChild(s);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1 && !c.classList.contains('u') && c.tagName !== 'BR') walk(c);
      });
    };
    walk(el);
  });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2, rootMargin: '0px 0px -6% 0px' });
  $$('.rv:not(.in),.fx:not(.in)', root).forEach(el => (el.dataset.manual ? null : io.observe(el)));
}

/* ---------------- split-flap ---------------- */
const FLAP_CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
function flap(el, text, { dur = 900, stagger = 40 } = {}) {
  text = (text ?? el.dataset.text ?? el.textContent).toUpperCase();
  el.classList.add('flap');
  el.setAttribute('aria-label', text);
  el.innerHTML = [...text].map(c => `<span${c === ' ' ? ' class="sp"' : ''} aria-hidden="true">${c === ' ' ? '' : '&nbsp;'}</span>`).join('');
  const cells = $$('span', el);
  if (REDUCED) { cells.forEach((s, i) => { if (text[i] !== ' ') s.textContent = text[i]; }); return Promise.resolve(); }
  return new Promise(res => {
    const t0 = performance.now();
    const step = now => {
      let done = true;
      cells.forEach((s, i) => {
        if (text[i] === ' ') return;
        const end = dur + i * stagger;
        if (now - t0 < end) { done = false; if (Math.random() < .5) s.textContent = /[A-Z0-9]/.test(text[i]) ? FLAP_CH[Math.random() * FLAP_CH.length | 0] : text[i]; }
        else s.textContent = text[i];
      });
      if (!done) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
}
function flapOnView(root = document) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    setTimeout(() => flap(e.target), +(e.target.dataset.flapDelay || 0));
  }), { threshold: .4 });
  $$('[data-flap]', root).forEach(el => { el.dataset.text = el.dataset.text || el.textContent.trim(); el.classList.add('flap'); el.innerHTML = [...el.dataset.text].map(c => `<span${c === ' ' ? ' class="sp"' : ''}>${c === ' ' ? '' : '&nbsp;'}</span>`).join(''); el.setAttribute('aria-label', el.dataset.text); io.observe(el); });
}

/* ---------------- count-up ---------------- */
function countUps(root = document) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, dec = +(el.dataset.dec || 0), pre = el.dataset.pre || '', suf = el.dataset.suf || '';
    const fmt = v => pre + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
    if (REDUCED) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), D = 1600;
    const step = now => { const k = clamp01((now - t0) / D), e3 = 1 - Math.pow(1 - k, 3); el.textContent = fmt(to * e3); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .5 });
  $$('[data-count]', root).forEach(el => io.observe(el));
}

/* ---------------- world clocks ---------------- */
function clocks(root = document) {
  const els = $$('[data-tz]', root); if (!els.length) return;
  const tick = () => els.forEach(el => {
    el.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: el.dataset.tz }).format(new Date());
  });
  tick(); setInterval(tick, 15000);
}

/* ---------------- preloader: stairs curtain + LOCAL → GLOBAL flap ---------------- */
function preloader() {
  const pl = $('.pl'); const html = document.documentElement;
  if (!pl) { html.classList.remove('loading'); return Promise.resolve(); }
  if ($('.pl-pct', pl)) return counter(pl, html);
  const t = $('.pl-flap', pl);
  const seen = sessionStorage.getItem('teo-pl');
  const go = () => new Promise(res => {
    pl.classList.add('fade');
    setTimeout(() => { pl.classList.add('out'); html.classList.remove('loading'); res(); }, 200);
    setTimeout(() => pl.remove(), 1600);
  });
  if (REDUCED || seen) { html.classList.remove('loading'); pl.remove(); return Promise.resolve(); }
  sessionStorage.setItem('teo-pl', 1);
  const ready = new Promise(r => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })));
  return Promise.all([flap(t, t.dataset.text, { dur: 700, stagger: 55 }), ready, new Promise(r => setTimeout(r, 1100))]).then(go);
}

/* percentage loader: counts with real load progress (images), never faster than ~1.4s, then lifts away */
function counter(pl, html) {
  const num = $('.pl-pct', pl), bar = $('.pl-bar i', pl);
  const done = () => new Promise(res => {
    pl.classList.add('out'); html.classList.remove('loading');
    setTimeout(res, 250); setTimeout(() => pl.remove(), 1400);
  });
  if (REDUCED || sessionStorage.getItem('teo-pl')) { html.classList.remove('loading'); pl.remove(); return Promise.resolve(); }
  sessionStorage.setItem('teo-pl', 1);
  const imgs = [...document.images].filter(i => i.loading !== 'lazy');
  const loaded = () => imgs.filter(i => i.complete).length / Math.max(1, imgs.length);
  let shown = 0, last = 0; const t0 = performance.now();
  return new Promise(res => {
    const frame = now => {
      const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
      const ready = document.readyState === 'complete' ? 1 : .9 * loaded();
      const target = Math.min(ready * 100, (now - t0) / 14);        // at most 100% in 1.4s
      shown += (target - shown) * (1 - Math.exp(-dt * 6));
      if (target >= 100 && shown > 99.4) shown = 100;
      num.textContent = Math.floor(shown); bar.style.transform = `scaleX(${shown / 100})`;
      if (shown < 100) requestAnimationFrame(frame); else setTimeout(() => done().then(res), 220);
    };
    requestAnimationFrame(frame);
  });
}

/* ---------------- plane cursor ---------------- */
function cursor() {
  if (!FINE || REDUCED) return;
  const el = document.createElement('div'); el.className = 'cur'; el.innerHTML = PLANE.replace('class="ic-plane"', '');
  document.body.appendChild(el); document.documentElement.classList.add('has-cur');
  const svg = $('svg', el);
  let x = innerWidth / 2, y = innerHeight / 2, vx = 0, vy = 0, ang = -45, last = 0;
  const frame = now => {
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
    const k = 1 - Math.exp(-dt * 22);
    const nx = x + (PTR.x - x) * k, ny = y + (PTR.y - y) * k; vx = nx - x; vy = ny - y; x = nx; y = ny;
    if (Math.hypot(vx, vy) > .6) { const target = Math.atan2(vy, vx) * 180 / Math.PI; let d = target - ang; d = ((d + 540) % 360) - 180; ang += d * (1 - Math.exp(-dt * 10)); }
    el.style.transform = `translate3d(${x}px,${y}px,0)`;
    svg.style.rotate = ang + 'deg';
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') el.classList.add('on'); }, { passive: true });
  document.addEventListener('mouseleave', () => el.classList.remove('on'));
  document.addEventListener('pointerover', e => el.classList.toggle('hot', !!e.target.closest('a,button,summary,input,[data-board],label')));
}

/* ---------------- boarding pass (gate) ---------------- */
let passN = 0;
function passHTML() {
  const id = 'code' + (++passN);
  return `
  <div class="pass-body">
    <div class="pass-top"><span>INVESTOR PASS</span><span>EARLY ACCESS</span></div>
    <div class="pass-route">
      <div><b>FIN</b><small>Investment Network</small></div>
      <div class="ln">${PLANE}</div>
      <div style="text-align:right"><b>TEO</b><small>TheBlock.</small></div>
    </div>
    <div class="pre">
      <h3>Your referral code, please.</h3>
      <p class="sub">You’ll find it in your invitation from the Founder’s Investment Network.</p>
    </div>
    <form novalidate autocomplete="off">
      <label for="${id}">Referral code</label>
      <div class="inrow">
        <input type="text" id="${id}" name="code" maxlength="32" autocomplete="off" autocapitalize="characters" spellcheck="false" required placeholder="ENTER CODE" aria-describedby="${id}-e ${id}-h">
        <button class="btn btn-or" type="submit">Continue <span aria-hidden="true">→</span></button>
      </div>
      <p class="err" id="${id}-e" role="alert">We couldn’t find that code. Check your invitation and try again.</p>
      <p class="hint" id="${id}-h">Your code is in your invitation. No code? <a href="#request" data-open="request">Request one</a>.</p>
    </form>
    <div class="ok" aria-live="polite">
      <h3>You’re in.</h3>
      <p>Your place in the Founder’s Investment Network is confirmed. Five steps to go:</p>
      <ol><li>Choose your allocation: USD 5,000, 10,000, 25,000, 50,000, 100,000 or more.</li><li>Verify your identity (KYC). It takes a few minutes.</li><li>Sign your investment documents.</li><li>Pay by bank transfer, card or crypto.</li><li>Once your payment clears, receive your share registration agreement.</li></ol>
      <a class="btn btn-or" data-continue href="${CFG.teoUrl}">Continue to your allocation ${ARROW.replace('<svg', '<svg width="18" height="18"')}</a>
    </div>
  </div>
  <div class="pass-perf"></div>
  <div class="pass-foot">
    <div class="pass-meta">
      <div><small>NETWORK</small><strong>Founder’s</strong></div>
      <div><small>ENTRY</small><strong>Pre-TEO</strong></div>
      <div><small>STATUS</small><strong class="st" data-status>Locked</strong></div>
    </div>
    <div class="barcode" aria-hidden="true"></div>
  </div>
  <div class="stamp" aria-hidden="true">CONFIRMED</div>`;
}

const gate = {
  code: '', boarded: false,
  passes: [],
  setAll(state, code) {
    this.passes.forEach(p => {
      p.dataset.state = state;
      $('[data-status]', p).textContent = { locked: 'Locked', checking: 'Checking…', error: 'Locked', boarded: 'Unlocked' }[state];
      if (code != null) $('input[name=code]', p).value = code;
      const c = $('[data-continue]', p); if (c) c.href = CFG.teoUrl + (this.code ? (CFG.teoUrl.includes('?') ? '&' : '?') + 'code=' + encodeURIComponent(this.code) : '');
    });
  },
  async submit(pass) {
    const input = $('input[name=code]', pass);
    const code = input.value.trim().toUpperCase().replace(/\s+/g, '');
    input.value = code;
    this.code = code;
    if (!/^[A-Z0-9-]{4,32}$/.test(code)) { this.fail(pass); return; }
    this.setAll('checking', code);
    let ok = false;
    try {
      if (CFG.mode === 'wordpress') {
        const fd = new FormData(); fd.set('action', 'topup_unlock_ajax'); fd.set('code', code); fd.set('page_id', CFG.pageId); fd.set('topup_nonce', CFG.nonce);
        const r = await fetch(CFG.ajaxUrl, { method: 'POST', credentials: 'include', body: fd }); const j = await r.json(); ok = !!(j && j.success);
      } else {
        await new Promise(r => setTimeout(r, REDUCED ? 200 : 1500));
        ok = true;
      }
    } catch (e) { ok = false; }
    if (!ok) { this.fail(pass); return; }
    if (CFG.mode === 'redirect') { location.href = CFG.teoUrl + '?code=' + encodeURIComponent(code); return; }
    this.boarded = true;
    sessionStorage.setItem('teo-code', code);
    this.setAll('boarded', code);
    window.dispatchEvent(new CustomEvent('teo:boarded', { detail: { code } }));
  },
  fail(pass) {
    this.setAll('locked');
    void pass.offsetWidth;
    pass.dataset.state = 'error';
    $('[data-status]', pass).textContent = 'Locked';
    $('input[name=code]', pass).focus();
  },
  mount(el) {
    el.classList.add('pass'); el.dataset.state = 'locked'; el.innerHTML = passHTML();
    if (el.dataset.cut) el.style.setProperty('--cut', el.dataset.cut);
    this.passes.push(el);
    const f = $('form', el), input = $('input', el);
    input.addEventListener('input', () => { const s = input.selectionStart; input.value = input.value.toUpperCase(); input.setSelectionRange(s, s); if (el.dataset.state === 'error') el.dataset.state = 'locked'; this.passes.forEach(p => { if (p !== el) $('input', p).value = input.value; }); });
    f.addEventListener('submit', e => { e.preventDefault(); this.submit(el); });
    const pre = new URLSearchParams(location.search).get('code') || sessionStorage.getItem('teo-prefill');
    if (pre) { input.value = pre.toUpperCase().slice(0, 32); sessionStorage.setItem('teo-prefill', input.value); }
  }
};

/* ---------------- gate pop-up ---------------- */
function modal() {
  const m = document.createElement('div');
  m.className = 'gx'; m.id = 'board';
  m.innerHTML = `<div class="gx-bg"></div><div class="gx-sc" data-close>
    <div class="gx-d" role="dialog" aria-modal="true" aria-labelledby="gx-t" tabindex="-1">
      <div class="gx-grab" aria-hidden="true"><i></i></div>
      <h2 class="sr-only" id="gx-t">Enter your referral code</h2>
      <button class="gx-x" data-close aria-label="Close">${CLOSE}</button>
      <div data-pass></div>
    </div></div>`;
  document.body.appendChild(m);
  gate.mount($('[data-pass]', m));
  const d = $('.gx-d', m);
  let lastFocus = null;
  const open = () => {
    if (m.classList.contains('open')) return;
    lastFocus = document.activeElement;
    m.classList.add('open'); document.documentElement.classList.add('lock');
    setTimeout(() => { const i = $('input', m); (gate.boarded ? $('[data-continue]', m) : i).focus({ preventScroll: true }); }, 350);
    history.replaceState(null, '', '#board');
  };
  const close = () => {
    m.classList.remove('open'); m.style.removeProperty('--drag'); document.documentElement.classList.remove('lock');
    if (location.hash === '#board') history.replaceState(null, '', location.pathname + location.search);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };
  m.addEventListener('click', e => { const c = e.target.closest('[data-close]'); if (c && (c !== $('.gx-sc', m) || e.target === c)) close(); });
  addEventListener('keydown', e => {
    if (!m.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { const f = $$('a[href],button,input', d).filter(x => x.offsetParent); const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });
  // phone: drag the sheet down past 110 px to close
  const grab = $('.gx-grab', m); let y0 = null;
  grab.addEventListener('pointerdown', e => { y0 = e.clientY; m.classList.add('dragging'); grab.setPointerCapture(e.pointerId); });
  grab.addEventListener('pointermove', e => { if (y0 == null) return; m.style.setProperty('--drag', Math.max(0, e.clientY - y0) + 'px'); });
  const up = e => { if (y0 == null) return; const dy = e.clientY - y0; y0 = null; m.classList.remove('dragging'); if (dy > 110) close(); else m.style.removeProperty('--drag'); };
  grab.addEventListener('pointerup', up); grab.addEventListener('pointercancel', up);
  document.addEventListener('click', e => { const b = e.target.closest('[data-board]'); if (b) { e.preventDefault(); closeSheets(); open(); } });
  if (location.hash === '#board') setTimeout(open, 600);
  return { open, close };
}

/* ---------------- form pop-ups: request a referral code, data room NDA ----------------
   Same shell as the gate pop-up (.gx). Opened by any [data-open="request"|"nda"]; opening one closes the others.
   Demo only: nothing is sent anywhere. Wire submit() to the CRM / e-signature service before launch. */
const SHEETS = {};
const closeSheets = () => { Object.values(SHEETS).forEach(s => s.close(true)); const g = $('#board'); if (g && g.classList.contains('open')) $('.gx-x', g).click(); };
const field = (n, label, type = 'text', extra = '') => `<label class="fm-f"><span>${label}</span><input type="${type}" name="${n}" ${extra}></label>`;
const ALLOC = ['USD 5,000', 'USD 10,000', 'USD 25,000', 'USD 50,000', 'USD 100,000', 'More than USD 100,000'];
const DATAROOM = [['Company', 'Business plan · Investor deck · FAQ'], ['Financials', 'Financial model · FY2025 audited accounts · 2026 management accounts'], ['Pipeline', 'Signed mandates'], ['Legal &amp; regulatory', 'Group structure · Regulatory documents · Licence status'], ['Corporate', 'Cap table · Disclosures']];
const FOLDER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
/* PLACEHOLDER: legal to supply the final NDA wording; the scroll-to-sign behaviour works with any length. */
const NDA_TEXT = `<p class="fm-draft">Draft placeholder. Final NDA wording to be supplied by TheBlock. legal.</p>
  <h4>1. Purpose</h4><p>The Block Group (“TheBlock.”) will share confidential information with you so that you can evaluate a possible investment in the Founder’s Investment Network round (the “Purpose”).</p>
  <h4>2. Confidential information</h4><p>Confidential information means every document, file and figure made available in the data room, including the business plan, financial model, audited and management accounts, signed mandates, cap table and regulatory documents, and any notes or copies you make from them.</p>
  <h4>3. Your obligations</h4><p>You will keep the confidential information secret, use it only for the Purpose, and not share it with anyone except your professional advisers who need it for the Purpose and are bound by equal duties of confidentiality.</p>
  <h4>4. Exceptions</h4><p>These obligations do not apply to information that is or becomes public through no fault of yours, that you already lawfully held, or that you must disclose by law or regulation, in which case you will tell TheBlock. first where allowed.</p>
  <h4>5. Watermarking and records</h4><p>Files are watermarked with your name and access is logged. You will not remove watermarks or try to identify other investors from the materials.</p>
  <h4>6. Return and deletion</h4><p>On request, or if you decide not to invest, you will delete or return the confidential information and any copies.</p>
  <h4>7. No offer</h4><p>Nothing in the data room is an offer of securities. Any investment is made only on the basis of the signed investment documents.</p>
  <h4>8. Term and law</h4><p>These obligations last for two years from the date you sign. This agreement is governed by the laws of the Abu Dhabi Global Market.</p>
  <p class="fm-end">End of agreement.</p>`;

function sheet(key, label, html, init) {
  const m = document.createElement('div');
  m.className = 'gx gx-fm'; m.id = key;
  m.innerHTML = `<div class="gx-bg"></div><div class="gx-sc" data-close>
    <div class="gx-d" role="dialog" aria-modal="true" aria-label="${label}" tabindex="-1">
      <div class="gx-grab" aria-hidden="true"><i></i></div>
      <button class="gx-x" data-close aria-label="Close">${CLOSE}</button>
      <div class="fm">${html}</div>
    </div></div>`;
  document.body.appendChild(m);
  const d = $('.gx-d', m); let lastFocus = null;
  const open = () => {
    if (m.classList.contains('open')) return;
    lastFocus = document.activeElement;
    m.classList.add('open'); document.documentElement.classList.add('lock');
    setTimeout(() => { const f = $('input:not([type=checkbox]),.btn', m); if (f) f.focus({ preventScroll: true }); }, 350);
  };
  const close = quiet => {
    if (!m.classList.contains('open')) return;
    m.classList.remove('open'); m.style.removeProperty('--drag');
    if (!quiet) { document.documentElement.classList.remove('lock'); if (lastFocus) lastFocus.focus({ preventScroll: true }); }
  };
  m.addEventListener('click', e => { const c = e.target.closest('[data-close]'); if (c && (c !== $('.gx-sc', m) || e.target === c)) close(); });
  addEventListener('keydown', e => {
    if (!m.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { const f = $$('a[href],button:not([disabled]),input,select,textarea,[tabindex="0"]', d).filter(x => x.offsetParent); const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });
  const grab = $('.gx-grab', m); let y0 = null;
  grab.addEventListener('pointerdown', e => { y0 = e.clientY; m.classList.add('dragging'); grab.setPointerCapture(e.pointerId); });
  grab.addEventListener('pointermove', e => { if (y0 == null) return; m.style.setProperty('--drag', Math.max(0, e.clientY - y0) + 'px'); });
  const up = e => { if (y0 == null) return; const dy = e.clientY - y0; y0 = null; m.classList.remove('dragging'); if (dy > 110) close(); else m.style.removeProperty('--drag'); };
  grab.addEventListener('pointerup', up); grab.addEventListener('pointercancel', up);
  init(m);
  SHEETS[key] = { open, close, el: m };
}

/* mark empty required fields; returns true when the form is complete */
function check(form) {
  let ok = true;
  $$('[required]', form).forEach(el => {
    const bad = el.type === 'checkbox' ? !el.checked : el.type === 'email' ? !/^\S+@\S+\.\S+$/.test(el.value.trim()) : !el.value.trim();
    (el.closest('.fm-f,.fm-tick') || el).classList.toggle('bad', bad);
    if (bad && ok) { el.focus(); ok = false; }
  });
  return ok;
}

function forms() {
  sheet('request', 'Request a referral code', `
    <div class="fm-top"><span>INVESTOR PASS</span><span>REFERRAL CODE</span></div>
    <form class="fm-form" novalidate>
      <div class="fm-pre"><h3>Request a referral code.</h3><p class="sub">Tell us a little about yourself and the team will be in touch.</p></div>
      <div class="fm-grid">
        ${field('name', 'Full name', 'text', 'autocomplete="name" required')}
        ${field('email', 'Email', 'email', 'autocomplete="email" required')}
        ${field('mobile', 'Mobile, with country code', 'tel', 'autocomplete="tel" placeholder="+971 50 000 0000" required')}
        ${field('country', 'Country of residence', 'text', 'autocomplete="country-name" required')}
        <label class="fm-f"><span>Allocation of interest</span><select name="alloc" required><option value="">Select</option>${ALLOC.map(a => `<option>${a}</option>`).join('')}</select></label>
        ${field('source', 'How did you hear about us?', 'text', 'required')}
        <label class="fm-f fm-w"><span>Message (optional)</span><textarea name="msg" rows="3"></textarea></label>
      </div>
      <label class="fm-tick"><input type="checkbox" name="consent" required><span>I agree that TheBlock. may contact me about this round and process my details under its Privacy Policy.</span></label>
      <button class="btn btn-or" type="submit">Send request <span aria-hidden="true">→</span></button>
    </form>
    <div class="fm-ok" aria-live="polite"><span class="fm-tickmark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span><h3>Request received.</h3><p>Thank you, the team will be in touch shortly.</p><button class="btn btn-jet" data-close>Close</button></div>`,
  m => {
    const f = $('form', m);
    f.addEventListener('input', e => { const w = e.target.closest('.fm-f,.fm-tick'); if (w) w.classList.remove('bad'); });
    f.addEventListener('submit', e => { e.preventDefault(); if (!check(f)) return; m.querySelector('.fm').classList.add('done'); setTimeout(() => $('.fm-ok .btn', m).focus({ preventScroll: true }), 50); });
  });

  sheet('nda', 'Data room NDA', `
    <div class="fm-top"><span>DATA ROOM · NDA</span><span>CONFIDENTIAL</span></div>
    <form class="fm-form" novalidate>
      <div class="fm-pre"><h3>Confidentiality agreement.</h3><p class="sub">Before you access the data room, please read and accept our non-disclosure agreement.</p></div>
      <div class="fm-nda" tabindex="0" role="document" aria-label="Non-disclosure agreement" data-native-scroll>${NDA_TEXT}</div>
      <p class="fm-scroll mono" aria-live="polite">Scroll to the end of the agreement to sign</p>
      <div class="fm-grid">
        ${field('name', 'Full name', 'text', 'autocomplete="name" required')}
        ${field('company', 'Company (optional)', 'text', 'autocomplete="organization"')}
        ${field('email', 'Email', 'email', 'autocomplete="email" required')}
        ${field('sign', 'Type your name to sign', 'text', 'required class="fm-sign"')}
      </div>
      <label class="fm-tick"><input type="checkbox" name="agree" required><span>I have read and agree to the Non-Disclosure Agreement, and I will keep the materials confidential.</span></label>
      <button class="btn btn-or" type="submit" disabled>Sign and continue <span aria-hidden="true">→</span></button>
    </form>
    <div class="fm-ok fm-room" aria-live="polite">
      <span class="fm-tickmark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>
      <h3>Data room unlocked.</h3>
      <p>A signed copy of the NDA is on its way to your email. Files are watermarked with your name and are for your use only.</p>
      <ul class="fm-folders">${DATAROOM.map(([h, p]) => `<li><i>${FOLDER}</i><span><b>${h}</b><small>${p}</small></span></li>`).join('')}</ul>
      <a class="btn btn-or" href="mailto:investors@the-block.com?subject=Data%20room%20download">Download all <span aria-hidden="true">→</span></a>
    </div>`,
  m => {
    const f = $('form', m), box = $('.fm-nda', m), btn = $('button[type=submit]', f), cue = $('.fm-scroll', m);
    const read = () => { if (box.scrollTop + box.clientHeight >= box.scrollHeight - 8) { btn.disabled = false; cue.textContent = 'Agreement read. You can sign now.'; cue.classList.add('ok'); box.removeEventListener('scroll', read); } };
    box.addEventListener('scroll', read, { passive: true });
    f.addEventListener('input', e => { const w = e.target.closest('.fm-f,.fm-tick'); if (w) w.classList.remove('bad'); });
    f.addEventListener('submit', e => {
      e.preventDefault(); if (btn.disabled || !check(f)) return;
      const n = $('[name=name]', f), s = $('[name=sign]', f);
      if (s.value.trim().toLowerCase() !== n.value.trim().toLowerCase()) { s.closest('.fm-f').classList.add('bad'); s.focus(); return; }
      m.querySelector('.fm').classList.add('done');
      const fr = $('.fm-ok .btn', m); setTimeout(() => fr.focus({ preventScroll: true }), 50);
    });
  });

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-open]'); if (!b || !SHEETS[b.dataset.open]) return;
    e.preventDefault(); closeSheets(); SHEETS[b.dataset.open].open();
  });
}

/* ---------------- drawers ---------------- */
function drawers() {
  $$('.dw').forEach(dw => {
    const p = $('.dw-p', dw);
    dw.addEventListener('click', e => { if (e.target.closest('[data-close]')) close(); });
    function close() { dw.classList.remove('open'); document.documentElement.classList.remove('lock'); }
    dw._open = () => { dw.classList.add('open'); document.documentElement.classList.add('lock'); setTimeout(() => p.focus({ preventScroll: true }), 50); };
    dw._close = close;
    addEventListener('keydown', e => { if (e.key === 'Escape' && dw.classList.contains('open')) close(); });
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-drawer]'); if (!b) return;
    e.preventDefault(); const dw = document.getElementById(b.dataset.drawer); if (dw && dw._open) dw._open();
  });
  // a [data-board] inside a drawer closes the drawer first
  document.addEventListener('click', e => { if (e.target.closest('.dw [data-board]')) $$('.dw.open').forEach(d => d._close()); }, true);
}

/* ---------------- FAQ: one open at a time, animated height ---------------- */
function faqs(root = document) {
  $$('.faq-list', root).forEach(list => {
    const items = $$('.faq-item', list);
    items.forEach(d => {
      const s = $('summary', d), body = $('.faq-body', d);
      s.addEventListener('click', e => {
        e.preventDefault();
        const opening = !d.open;
        items.forEach(o => { if (o !== d && o.open) toggle(o, false); });
        toggle(d, opening);
      });
    });
    function toggle(d, open) {
      const body = $('.faq-body', d);
      if (REDUCED) { d.open = open; return; }
      if (open) { d.open = true; const h = body.scrollHeight; body.style.height = '0px'; requestAnimationFrame(() => { body.style.height = h + 'px'; }); body.addEventListener('transitionend', () => { body.style.height = ''; }, { once: true }); }
      else { body.style.height = body.scrollHeight + 'px'; requestAnimationFrame(() => { body.style.height = '0px'; }); body.addEventListener('transitionend', () => { d.open = false; body.style.height = ''; }, { once: true }); }
    }
  });
}

/* ---------------- pill nav + flight progress ---------------- */
function chrome({ heroSel = '.hero', links = [] } = {}) {
  const pn = document.createElement('nav');
  pn.className = 'pn'; pn.setAttribute('aria-label', 'Sections');
  pn.innerHTML = `<div class="pn-bar"><a class="pn-logo" href="#top" aria-label="Back to top"><i></i></a>${links.map(([h, t]) => `<a class="pn-item" href="${h}"><span class="pn-face">${t}</span><span class="pn-alt" aria-hidden="true">${t}</span><span class="pn-fill"></span></a>`).join('')}</div>
    <button class="pn-cta" data-board>Invest now ${ARROW.replace('<svg', '<svg width="16" height="16"')}</button>`;
  document.body.appendChild(pn);
  const fp = document.createElement('div');
  fp.className = 'fprog'; fp.setAttribute('aria-hidden', 'true');
  fp.innerHTML = `<span>FIN</span><span class="trk"><span class="done"></span><span class="pl">${PLANE}</span></span><span>TEO</span>`;
  document.body.appendChild(fp);
  const hero = $(heroSel);
  const items = $$('.pn-item', pn), targets = items.map(a => $(a.getAttribute('href')));
  const upd = () => {
    const past = hero ? hero.getBoundingClientRect().bottom < innerHeight * .55 : scrollY > 200;
    pn.classList.toggle('on', past); fp.classList.toggle('on', past);
    const max = document.documentElement.scrollHeight - innerHeight;
    fp.style.setProperty('--p', clamp01(scrollY / max).toFixed(4));
    let cur = -1; targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < innerHeight * .5) cur = i; });
    items.forEach((a, i) => a.setAttribute('aria-current', i === cur ? 'true' : 'false'));
  };
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); onFrame(upd); upd();
}

/* ---------------- scroll progress of a tall (pinned) section ---------------- */
function pinProgress(sec) {
  const r = sec.getBoundingClientRect();
  return clamp01(-r.top / Math.max(1, r.height - innerHeight));
}
/** 0 → 1 while an element travels from entering the bottom of the viewport to leaving the top */
function passProgress(el) {
  const r = el.getBoundingClientRect();
  return clamp01((innerHeight - r.top) / (innerHeight + r.height));
}

/* ---------------- boot ---------------- */
/* ---------------- smooth scroll: wheel input eases toward its target; touch keeps native momentum ---------------- */
const smooth = { y: 0, t: 0, on: false, run: false };
/* scroll-linked scenes register here; the eased wheel scroller calls them right after it moves the page,
   so pinned/sticky content and JS-driven transforms update in the same frame (no one-frame lag) */
const hooks = [];
const onFrame = f => hooks.push(f);

function smoothScroll() {
  const max = () => document.documentElement.scrollHeight - innerHeight;
  const ease = t => 1 - Math.pow(1 - t, 3);
  let last = 0, jump = null;
  const frame = now => {
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
    if (jump) {                                        // anchor jumps use a timed curve
      const k = Math.min(1, (now - jump.t0) / jump.d);
      smooth.y = jump.from + (jump.to - jump.from) * ease(k);
      if (k >= 1) { smooth.t = smooth.y; jump = null; }
    } else smooth.y += (smooth.t - smooth.y) * (1 - Math.exp(-dt * 6.5));
    window.scrollTo(0, smooth.y);
    hooks.forEach(f => f());
    if (jump || Math.abs(smooth.t - smooth.y) > .4) requestAnimationFrame(frame);
    else { window.scrollTo(0, smooth.t); smooth.run = false; last = 0; }
  };
  const kick = () => { if (!smooth.run) { smooth.run = true; requestAnimationFrame(frame); } };
  const go = y => { smooth.y = scrollY; jump = { from: scrollY, to: Math.max(0, Math.min(max(), y)), t0: performance.now(), d: Math.min(1600, 500 + Math.abs(y - scrollY) * .25) }; kick(); };
  window.TEO.scrollTo = go;
  // anchor links glide instead of jumping
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || a.matches('[data-board]')) return;
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const el = document.querySelector(id); if (!el) return;
    e.preventDefault();
    const y = el.getBoundingClientRect().top + scrollY;
    if (REDUCED) window.scrollTo(0, y); else go(y);
    history.replaceState(null, '', id === '#top' ? location.pathname + location.search : id);
  });
  if (!FINE || REDUCED) return;
  smooth.on = true; smooth.y = smooth.t = scrollY;
  addEventListener('wheel', e => {
    if (e.ctrlKey || document.documentElement.classList.contains('lock') || e.target.closest('.gx,.dw,[data-native-scroll]')) return;
    if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;   // sideways swipes stay native (card rails)
    e.preventDefault();
    jump = null;
    const d = Math.max(-260, Math.min(260, e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY));
    if (!smooth.run) smooth.y = smooth.t = scrollY;
    smooth.t = Math.max(0, Math.min(max(), smooth.t + d));
    kick();
  }, { passive: false });
  // keyboard, scrollbar or find-in-page moved the page: follow it
  addEventListener('scroll', () => { if (!smooth.run) smooth.y = smooth.t = scrollY; }, { passive: true });
}

function boot(opts = {}) {
  smoothScroll();
  $$('[data-pass]').forEach(el => gate.mount(el));
  const M = modal();
  forms();
  drawers(); faqs(); reveals(); flapOnView(); countUps(); clocks(); cursor();
  chrome(opts);
  $$('canvas.stars').forEach(cv => new Starfield(cv, cv.dataset.pal));
  const pre = sessionStorage.getItem('teo-code');
  if (pre) { gate.code = pre; }
  return preloader().then(() => ({ modal: M }));
}

window.TEO = { onFrame, $, $$, clamp01, REDUCED, PHONE, PLANE, ARROW, CLOSE, CFG, Starfield, flap, reveals, pinProgress, passProgress, gate, boot };
})();

/* ---------- premium layer: sky hero motion, takeoff fly-over, analog clocks ---------- */
(function () {
  const { $, $$, clamp01, REDUCED } = window.TEO;
  const root = document.documentElement;
  const base = (document.currentScript && document.currentScript.src) || '';
  const IMG = new URL('../img/', base || location.href).href;
  window.TEO.IMG = IMG;

  /* sky hero: scroll zooms into the engine, clouds lift, pointer adds a little parallax */
  function skyHero(hero) {
    if (!hero) return;
    let mx = 0, my = 0, tx = 0, ty = 0, raf = 0;
    const set = () => {
      raf = 0;
      const p = REDUCED ? 0 : clamp01(scrollY / innerHeight);
      hero.style.setProperty('--p', p.toFixed(4));
      mx += (tx - mx) * .08; my += (ty - my) * .08;
      hero.style.setProperty('--mx', mx.toFixed(3)); hero.style.setProperty('--my', my.toFixed(3));
      if (Math.abs(tx - mx) > .002 || Math.abs(ty - my) > .002) raf = requestAnimationFrame(set);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(set); };
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', kick);
    window.TEO.onFrame(() => { if (raf) { cancelAnimationFrame(raf); raf = 0; } set(); });
    if (!REDUCED) addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; kick(); }, { passive: true });
    set();
  }

  /* after a successful boarding the matte-black jet takes off across the screen */
  addEventListener('teo:boarded', () => {
    if (REDUCED) return;
    const j = document.createElement('img');
    j.className = 'takeoff'; j.alt = ''; j.src = IMG + 'jet-full.webp';
    document.body.appendChild(j);
    setTimeout(() => j.remove(), 3000);
  });

  /* analog clocks: <div class="aclock" data-atz="Asia/Dubai" data-city="DXB"> */
  function aclocks() {
    const els = $$('[data-atz]'); if (!els.length) return;
    els.forEach(el => { el.innerHTML = `<span class="face"><i class="h"></i><i class="m"></i><i class="s"></i></span><span>${el.dataset.city}</span><b></b>`; });
    const tick = () => els.forEach(el => {
      const parts = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: el.dataset.atz }).formatToParts(new Date());
      const g = t => +parts.find(p => p.type === t).value;
      const h = g('hour') % 12, m = g('minute'), s = g('second');
      el.querySelector('.h').style.transform = `rotate(${h * 30 + m * .5}deg)`;
      el.querySelector('.m').style.transform = `rotate(${m * 6 + s * .1}deg)`;
      el.querySelector('.s').style.transform = `rotate(${s * 6}deg)`;
      el.querySelector('b').textContent = String(g('hour')).padStart(2, '0') + ':' + String(m).padStart(2, '0');
    });
    tick(); setInterval(tick, 1000);
  }

  window.TEO.skyHero = skyHero;
  window.TEO.aclocks = aclocks;
})();
