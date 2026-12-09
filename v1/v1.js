/* V1 · full journey: scroll-linked scenes (hero, idea, ticket, itinerary, facts, safety) */
import { buildBoard, buildPartners, words } from '../shared/js/content.js';

const { $, $$, clamp01, REDUCED, PHONE, pinProgress, passProgress } = window.TEO;

buildBoard($('.board'));
buildPartners($$('.partners .mq'));

const pitchA = words($('.pitch.a')), pitchB = words($('.pitch.b')), sfWords = words($('.sf-para'));

/* place an element along an SVG path inside a scaled <svg> */
function along(svg, path, el, p) {
  const len = path.getTotalLength(), a = path.getPointAtLength(p * len), b = path.getPointAtLength(Math.min(len, p * len + 1));
  const vb = svg.viewBox.baseVal, sx = svg.clientWidth / vb.width, sy = svg.clientHeight / vb.height;
  const sr = svg.getBoundingClientRect(), pr = el.offsetParent.getBoundingClientRect();
  const ang = Math.atan2((b.y - a.y) * sy, (b.x - a.x) * sx) * 180 / Math.PI;
  el.style.transform = `translate(${sr.left - pr.left + a.x * sx}px,${sr.top - pr.top + a.y * sy}px) rotate(${ang}deg)`;
}

/* dial dots: four stops along the half circle */
const dial = $('.dial'), dots = $$('.dial .dot'), stopN = $('[data-stopn]');
dots.forEach((d, i) => {
  const th = i * Math.PI / 3, x = 400 - 340 * Math.cos(th), y = 400 - 340 * Math.sin(th);
  d.style.setProperty('--x', (x / 800 * 100) + '%'); d.style.setProperty('--y', (y / 420 * 100) + '%');
});

/* typed fields on the ticket */
const typed = $$('.tk-pass [data-type]').map(el => ({ el, txt: el.dataset.type }));
typed.forEach(t => (t.el.textContent = ''));

window.TEO.boot({ heroSel: '#top', links: [['#ticket', 'Ticket'], ['#route', 'Itinerary'], ['#departures', 'Departures'], ['#partners', 'Partners'], ['#faq', 'FAQ']] });
window.TEO.skyHero($('#top'));
window.TEO.aclocks();

/* ---------- scroll scenes ---------- */
const idea = $('#idea'), ticket = $('#ticket'), route = $('#route'), safety = $('#safety'), dep = $('#departures'), facts = $('#facts'), gate = $('#gate');
const ideaSvg = $('.route svg', idea), ideaPath = $('.route .drawn', idea), rplane = $('.rplane', idea);
const tkPass = $('.tk-pass'), tkLn = $('.tk-ln');
const dialSvg = $('svg', dial), dialPath = $('.dial-on', dial), dplane = $('.dplane'), stops = $$('.stop'), steps = $$('.rt-steps span');

function render() {
  // 02 idea: line A greys in, swaps to line B, route draws LOCAL → GLOBAL, engines drift through
  const pi = REDUCED ? 1 : pinProgress(idea);
  const a = clamp01(pi / .42), b = clamp01((pi - .5) / .4);
  pitchA.forEach((w, i) => w.classList.toggle('on', a > i / pitchA.length));
  pitchB.forEach((w, i) => w.classList.toggle('on', b > i / pitchB.length));
  idea.classList.toggle('swap', pi > .46);
  const rp = clamp01((pi - .05) / .9);
  idea.style.setProperty('--p', rp.toFixed(4));
  along(ideaSvg, ideaPath, rplane, rp);

  // 03 ticket: pass straightens, fields type in, stub tears off, the tail climbs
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

  // 04 itinerary: the plane flies the dial; stops cross-fade
  const pr = REDUCED ? 1 : pinProgress(route);
  const dp = clamp01((pr - .04) / .82);
  dial.style.setProperty('--p', dp.toFixed(4));
  along(dialSvg, dialPath, dplane, dp);
  const idx = Math.min(3, Math.floor(dp * 3 + .5));
  stops.forEach((s, i) => s.classList.toggle('on', i === idx));
  steps.forEach((s, i) => s.classList.toggle('on', i <= idx));
  dots.forEach((d, i) => d.classList.toggle('on', i <= idx));
  stopN.textContent = '0' + (idx + 1);

  // parallax on the photographic sections
  dep.style.setProperty('--dp', passProgress(dep).toFixed(4));
  facts.style.setProperty('--fp', passProgress(facts).toFixed(4));
  gate.style.setProperty('--gp', passProgress(gate).toFixed(4));

  // 08 safety: ghost word drifts, shield floats, paragraph greys in word by word
  const sp = passProgress(safety);
  safety.style.setProperty('--p', sp.toFixed(4));
  const g = clamp01((sp - .2) / .35);
  sfWords.forEach((w, i) => w.classList.toggle('on', REDUCED || g > i / sfWords.length));
}
let raf = 0;
const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); };
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
render();

$$('[data-year]').forEach(el => (el.textContent = new Date().getFullYear()));
