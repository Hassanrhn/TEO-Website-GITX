/* V1 · full journey: scroll-linked scenes (hero, investor pass, facts, protection) */
import { buildBoard, buildPartners, words } from '../shared/js/content.js';

const { $, $$, clamp01, REDUCED, PHONE, pinProgress, passProgress } = window.TEO;

buildBoard($('.board'));
buildPartners($$('#services .mq'));

const sfWords = words($('.sf-para'));

/* place an element along an SVG path inside a scaled <svg> */
function along(svg, path, el, p) {
  const len = path.getTotalLength(), a = path.getPointAtLength(p * len);
  const vb = svg.viewBox.baseVal, sx = svg.clientWidth / vb.width, sy = svg.clientHeight / vb.height;
  const sr = svg.getBoundingClientRect(), pr = el.offsetParent.getBoundingClientRect();
  el.style.transform = `translate(${sr.left - pr.left + a.x * sx}px,${sr.top - pr.top + a.y * sy}px)`;
}

/* typed fields on the investor pass */
const typed = $$('.tk-pass [data-type]').map(el => ({ el, txt: el.dataset.type }));
typed.forEach(t => (t.el.textContent = ''));

window.TEO.boot({ heroSel: '#top', links: [['#traction', 'Traction'], ['#stake', 'Your stake'], ['#valuation', 'Valuation'], ['#services', 'What we do'], ['#protection', 'Protection']] });
window.TEO.skyHero($('#top'));
window.TEO.aclocks();

/* ---------- scroll scenes ---------- */
const ticket = $('#stake'), safety = $('#protection'), dep = $('#valuation'), facts = $('#facts'), gate = $('#access');
const faGhost = $('.fa-chartbg'), faSvg = $('.fa-chart'), faLine = $('.fa-line'), faDot = $('.fa-dot');
const tk3d = $('.tk-3d'), tkPass = $('.tk-pass'), tkLn = $('.tk-ln');

/* eased values: scroll sets the target, each frame glides toward it (soft, frame-rate independent) */
const S = {}, T = {}; let lastT = 0, settling = false;
const ease = (k, t) => { T[k] = t; if (S[k] == null || REDUCED) S[k] = t; return S[k]; };
function step(now) {
  const dt = Math.min(.05, lastT ? (now - lastT) / 1000 : .016); lastT = now;
  let moving = false;
  for (const k in T) { const d = T[k] - S[k]; if (Math.abs(d) > 1e-4) { S[k] += d * (1 - Math.exp(-dt * 7)); moving = true; } else S[k] = T[k]; }
  render();
  if (moving) requestAnimationFrame(step); else { settling = false; lastT = 0; }
}
const settle = () => { if (!settling) { settling = true; requestAnimationFrame(step); } };

function render() {
  // 03 your stake: pass straightens, fields type in, stub tears off
  const pt = REDUCED ? 1 : pinProgress(ticket);
  ticket.style.setProperty('--tp', pt.toFixed(4));
  if (!PHONE()) {
    const flat = clamp01(pt / .3);
    tkPass.style.setProperty('--rx', ((1 - flat) * 28).toFixed(2) + 'deg');
    tkPass.style.setProperty('--ry', ((1 - flat) * -18).toFixed(2) + 'deg');
    const tp = clamp01((pt - .15) / .6);
    const total = typed.reduce((s, t) => s + t.txt.length, 0);
    let chars = Math.round(tp * total), active = null;
    typed.forEach(t => { const n = Math.max(0, Math.min(t.txt.length, chars)); chars -= t.txt.length; t.el.textContent = t.txt.slice(0, n); if (n > 0 && n < t.txt.length) active = t.el; t.el.classList.remove('typing'); });
    if (active) active.classList.add('typing');
    tkLn.style.setProperty('--fly', clamp01((pt - .1) / .7).toFixed(3));
    // set on the wrapper so the pass and its floor shadow share it (the stub and its share of the shadow fade out together)
    tk3d.style.setProperty('--tear', clamp01((pt - .8) / .16).toFixed(3));
  } else if (!typed[0].el.textContent) typed.forEach(t => (t.el.textContent = t.txt));

  // parallax on the photographic sections; in key facts a growth line draws left to right and fills the word
  dep.style.setProperty('--dp', ease('dp', passProgress(dep)).toFixed(4));
  const fk = ease('fk', REDUCED ? 1 : clamp01((passProgress(facts) - .12) / .5));
  faGhost.style.setProperty('--fk', fk.toFixed(4));
  along(faSvg, faLine, faDot, Math.max(.001, fk));
  gate.style.setProperty('--gp', ease('gp', passProgress(gate)).toFixed(4));

  // 07 protection: paragraph greys in word by word (ghost word and shield stay put)
  const sp = passProgress(safety);
  const g = clamp01((sp - .2) / .35);
  sfWords.forEach((w, i) => w.classList.toggle('on', REDUCED || g > i / sfWords.length));
}
let raf = 0;
const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); settle(); }); };
addEventListener('scroll', onScroll, { passive: true });
window.TEO.onFrame(() => { if (raf) { cancelAnimationFrame(raf); raf = 0; } render(); settle(); });
addEventListener('resize', onScroll);
render();

/* journey rail on phones: drag with a mouse too (touch and trackpads scroll natively) */
const rail = $('.jr-cards');
if (rail) {
  let d = null;
  rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || rail.scrollWidth <= rail.clientWidth) return; d = { x: e.clientX, s: rail.scrollLeft, moved: false }; });
  addEventListener('pointermove', e => { if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 4) { d.moved = true; rail.classList.add('drag'); } rail.scrollLeft = d.s - dx; });
  addEventListener('pointerup', () => {
    if (!d) return; const moved = d.moved; d = null; rail.classList.remove('drag');
    if (moved) { const w = rail.querySelector('.jc').offsetWidth + 14; rail.scrollTo({ left: Math.round(rail.scrollLeft / w) * w, behavior: 'smooth' }); }
  });
}

$$('[data-year]').forEach(el => (el.textContent = new Date().getFullYear()));
