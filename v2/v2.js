/* V2 · four scrolls: on-enter timelines, auto-advance, hand-offs. No pinned sections. */
import { buildBoard, buildPartners, ROWS, STOPS, has3D } from '../shared/js/content.js';

const { $, $$, clamp01, REDUCED, PHONE, PLANE, passProgress } = window.TEO;

buildBoard($('.s3 .board'), ROWS.slice(0, 4));
buildBoard($('#dw-board .board'), ROWS);
buildPartners($$('.s3-partners .mq'));

window.TEO.boot({ heroSel: '#top', links: [['#route', 'Route'], ['#departures', 'Departures'], ['#gate', 'Gate']] }).then(() => {
  if (has3D) {
    import('../shared/js/scenes.js').then(({ mountGlobe }) => {
      mountGlobe($('#globe'), { dotsUrl: '../shared/data/land-dots.json', routes: ['London', 'New York', 'Singapore', 'Vienna', 'Hong Kong', 'Zurich', 'Mumbai', 'Tokyo'] })
        .then(() => $('.s4').classList.add('has-globe'));
    });
  }
});
window.TEO.skyHero($('#top'));
window.TEO.aclocks();

/* ---------- S1: the idea swaps under the headline ---------- */
const sws = $$('.hs-copy .sw');
let sw = 0;
if (!REDUCED) setInterval(() => { sws[sw].classList.remove('on'); sw = (sw + 1) % sws.length; sws[sw].classList.add('on'); }, 3600);

/* ---------- S2: the route — rail + 3D pass, auto-advance every 3.5 s ---------- */
const rail = $('.rail'), stopBox = $('.s2-stop'), card = $('.rp-card'), faces = { front: $('.rp-face.front'), back: $('.rp-face.back') };
const btns = STOPS.map((s, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.setAttribute('role', 'tab'); b.id = 'stop-' + i; b.textContent = `0${i + 1} ${s.k}`;
  b.addEventListener('click', () => { go(i); restart(); });
  rail.appendChild(b);
  return b;
});
stopBox.setAttribute('role', 'tabpanel');

function passFace(i) {
  const s = STOPS[i];
  return `<div class="rp-main">
      <div class="rp-top"><span>BOARDING PASS · TBC 001</span><span>STOP 0${i + 1}/04</span></div>
      <div class="rp-route"><div><b>GTX</b><small>INVITED VIA</small></div><div class="rp-ln" style="--k:${(i + 1) / 4}">${PLANE}</div><div class="r"><b>TBS</b><small>THEBLOCK. STREET</small></div></div>
      <div class="rp-grid">
        <div><small>STOP</small><b>${s.k}</b></div>
        <div><small>PASSENGER</small><b>You</b></div>
        <div><small>STATUS</small><b><span class="pill ${s.cls}">${s.st}</span></b></div>
      </div>
    </div>
    <div class="rp-stub"><small>TBC 001</small><span class="big">${s.code}</span><span class="bc"></span><small>${i === 3 ? 'DEPARTED' : 'GATE · ACCESS'}</small></div>`;
}

let cur = -1, ry = 0, showing = 'front';
function go(i) {
  i = (i + STOPS.length) % STOPS.length;
  if (i === cur) return;
  const s = STOPS[i];
  btns.forEach((b, k) => { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); b.tabIndex = k === i ? 0 : -1; });
  rail.style.setProperty('--i', i);
  // text cross-fade
  stopBox.classList.add('out');
  setTimeout(() => {
    stopBox.innerHTML = `<span class="n mono">0${i + 1} · ${s.k}</span><h3>${s.h}</h3><p>${s.p}</p>`;
    stopBox.setAttribute('aria-labelledby', 'stop-' + i);
    requestAnimationFrame(() => stopBox.classList.remove('out'));
  }, cur < 0 ? 0 : 260);
  // the pass flips: draw the stop on the hidden face, then turn
  if (cur < 0) { faces.front.innerHTML = passFace(i); }
  else {
    const hidden = showing === 'front' ? 'back' : 'front';
    faces[hidden].innerHTML = passFace(i);
    ry += (i > cur || (cur === 3 && i === 0)) ? -180 : 180;
    card.style.setProperty('--ry', ry + 'deg');
    showing = hidden;
  }
  cur = i;
}
go(0);

let timer = 0, inView = false, hover = false;
const DUR = 3500;
function restart() {
  clearInterval(timer);
  // re-trigger the rail fill animation
  const b = btns[cur]; b.setAttribute('aria-selected', 'false'); void b.offsetWidth; b.setAttribute('aria-selected', 'true');
  rail.style.setProperty('--dur', DUR / 1000 + 's');
  const run = inView && !hover && !REDUCED;
  rail.classList.toggle('paused', !run);
  if (run) timer = setInterval(() => { go(cur + 1); restart(); }, DUR);
}
$('[data-prev]').addEventListener('click', () => { go(cur - 1); restart(); });
$('[data-next]').addEventListener('click', () => { go(cur + 1); restart(); });
rail.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(cur + (e.key === 'ArrowRight' ? 1 : -1)); btns[cur].focus(); restart(); }
});
const s2 = $('#route');
s2.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hover = true; restart(); } });
s2.addEventListener('pointerleave', () => { hover = false; restart(); });
s2.addEventListener('focusin', () => { hover = true; restart(); });
s2.addEventListener('focusout', () => { hover = false; restart(); });
new IntersectionObserver(([e]) => { inView = e.isIntersecting; restart(); }, { threshold: .45 }).observe(s2);

// pointer tilt on the pass
const tilt = $('.rp-tilt');
if (!REDUCED) s2.addEventListener('pointermove', e => {
  const r = s2.getBoundingClientRect();
  tilt.style.setProperty('--tx', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
  tilt.style.setProperty('--ty', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
});

/* ---------- S3: safety chips pop on enter ---------- */
new IntersectionObserver(([e], io) => { if (e.isIntersecting) { e.target.classList.add('in'); io.disconnect(); } }, { threshold: .6 }).observe($('.s3-safe'));

/* ---------- hand-offs: scroll-linked only between screens ---------- */
const s3 = $('#departures'), s2jet = $('.s2-jet');
function render() {
  s2.style.setProperty('--hp', passProgress(s2).toFixed(4));
  s3.style.setProperty('--sp', passProgress(s3).toFixed(4));
}
let raf = 0;
addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); }, { passive: true });
render();

$$('[data-year]').forEach(el => (el.textContent = new Date().getFullYear()));
