/* V1 · full journey: scroll-linked scenes (hero, idea orbit, investor pass, facts, protection) */
import { buildBoard, buildPartners, words } from '../shared/js/content.js';

const { $, $$, clamp01, REDUCED, PHONE, pinProgress, passProgress } = window.TEO;

buildBoard($('.board'), undefined, { clock: $('.dep-clock') });
buildPartners($$('#services .mq'));

const pitchA = words($('.pitch.a')), pitchB = words($('.pitch.b')), sfWords = words($('.sf-para'));

/* ---------- the idea: investor cities join the cap table on three orbits ---------- */
const CITIES = [
  ['London', 'LON', 0, -150], ['New York', 'NYC', 0, 30], ['Singapore', 'SIN', 0, 105],
  ['Zurich', 'ZRH', 1, -110], ['Hong Kong', 'HKG', 1, -20], ['Riyadh', 'RUH', 1, 60], ['Toronto', 'YYZ', 1, 150],
  ['Mumbai', 'BOM', 2, -165], ['Vienna', 'VIE', 2, -75], ['Tokyo', 'TYO', 2, -10], ['Paris', 'PAR', 2, 80], ['Sydney', 'SYD', 2, 128]
];
const RADII = [235, 345, 455];
const chipBox = $('.orb-chips'), lineBox = $('.orb-lines'), orbN = $('[data-orbn]');
const chips = CITIES.map(([name, short, ring, deg], i) => {
  const el = document.createElement('span');
  el.className = 'oc-chip';
  el.innerHTML = `<i></i><span class="fl">${name}</span><span class="sh">${short}</span>`;
  chipBox.appendChild(el);
  const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  ln.setAttribute('pathLength', '1'); ln.setAttribute('x1', 0); ln.setAttribute('y1', 0);
  lineBox.appendChild(ln);
  return { el, ln, ring, deg, t: i / CITIES.length };
});

/* typed fields on the investor pass */
const typed = $$('.tk-pass [data-type]').map(el => ({ el, txt: el.dataset.type }));
typed.forEach(t => (t.el.textContent = ''));

window.TEO.boot({ heroSel: '#top', links: [['#idea', 'The idea'], ['#stake', 'Your stake'], ['#offerings', 'Offerings'], ['#services', 'Services'], ['#protection', 'Protection']] });
window.TEO.skyHero($('#top'));
window.TEO.aclocks();

/* ---------- scroll scenes ---------- */
const idea = $('#idea'), ticket = $('#stake'), safety = $('#protection'), dep = $('#offerings'), facts = $('#facts'), gate = $('#access');
const orbit = $('.orbit');
const tkPass = $('.tk-pass'), tkLn = $('.tk-ln');

function render() {
  // 02 idea: line A greys in, the company unlocks, line B greys in while investor cities join and the orbits turn
  const pi = REDUCED ? 1 : pinProgress(idea);
  const a = clamp01(pi / .3), b = clamp01((pi - .4) / .3);
  pitchA.forEach((w, i) => w.classList.toggle('on', a > i / pitchA.length));
  pitchB.forEach((w, i) => w.classList.toggle('on', b > i / pitchB.length));
  idea.classList.toggle('swap', pi > .36);
  idea.classList.toggle('open', pi > .36);
  const join = clamp01((pi - .38) / .5), spin = pi * 46 - 12;
  orbit.style.setProperty('--op', join.toFixed(3));
  let n = 0;
  chips.forEach(c => {
    const k = clamp01((join - c.t * .85) / .15);
    if (k > .5) n++;
    const ang = (c.deg + spin * (c.ring % 2 ? -1 : 1)) * Math.PI / 180, r = RADII[c.ring];
    const x = Math.cos(ang) * r, y = Math.sin(ang) * r * .92;
    c.el.style.setProperty('--x', (50 + x / 10) + '%');
    c.el.style.setProperty('--y', (50 + y / 10) + '%');
    c.el.style.setProperty('--c', k.toFixed(3));
    c.ln.setAttribute('x2', x.toFixed(1)); c.ln.setAttribute('y2', y.toFixed(1));
    c.ln.style.setProperty('--l', k.toFixed(3));
  });
  orbN.textContent = n;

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
    tkPass.style.setProperty('--tear', clamp01((pt - .8) / .16).toFixed(3));
  } else if (!typed[0].el.textContent) typed.forEach(t => (t.el.textContent = t.txt));

  // parallax on the photographic sections; the jet in "Equity" crosses left to right
  dep.style.setProperty('--dp', passProgress(dep).toFixed(4));
  facts.style.setProperty('--fp', passProgress(facts).toFixed(4));
  gate.style.setProperty('--gp', passProgress(gate).toFixed(4));

  // 07 protection: paragraph greys in word by word (ghost word and shield stay put)
  const sp = passProgress(safety);
  const g = clamp01((sp - .2) / .35);
  sfWords.forEach((w, i) => w.classList.toggle('on', REDUCED || g > i / sfWords.length));
}
let raf = 0;
const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); };
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
render();

$$('[data-year]').forEach(el => (el.textContent = new Date().getFullYear()));
