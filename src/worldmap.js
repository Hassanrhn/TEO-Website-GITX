/*
 * Dotted world map for "The idea" section.
 *  - Land is drawn as dots (Natural Earth projection, world-atlas 110m countries).
 *  - Routes arc out of Dubai to investor cities; setProgress(0..1) draws them in.
 *  - Click or tap anywhere: an arrow points at the spot, the country lights up and its name appears.
 * Built with esbuild into shared/js/worldmap.js (npm run build).
 */
import { geoNaturalEarth1, geoPath, geoContains } from 'd3-geo';
import { feature } from 'topojson-client';
import world from 'world-atlas/countries-110m.json';

const NAMES = {
  'United States of America': 'United States', 'Dem. Rep. Congo': 'DR Congo', 'Central African Rep.': 'Central African Republic',
  'Bosnia and Herz.': 'Bosnia and Herzegovina', 'Dominican Rep.': 'Dominican Republic', 'Eq. Guinea': 'Equatorial Guinea',
  'S. Sudan': 'South Sudan', 'Solomon Is.': 'Solomon Islands', 'Falkland Is.': 'Falkland Islands', 'W. Sahara': 'Western Sahara',
  'N. Cyprus': 'Northern Cyprus', 'Fr. S. Antarctic Lands': 'French Southern Lands', 'eSwatini': 'Eswatini', 'Macedonia': 'North Macedonia'
};
const SVGNS = 'http://www.w3.org/2000/svg';
const W = 1000, STEP = 8.5;

export function mountMap(root, { hub, cities }) {
  const countries = feature(world, world.objects.countries).features.filter(f => f.properties.name !== 'Antarctica');
  const proj = geoNaturalEarth1().fitWidth(W, { type: 'Sphere' });
  const y0 = proj([0, 84])[1], y1 = proj([0, -57])[1], H = y1 - y0;
  const P = ll => { const [x, y] = proj(ll); return [x, y - y0]; };
  root.style.setProperty('--ar', (W / H).toFixed(4));

  /* land dots, each tagged with its country (one colour per country in an off-screen raster) */
  const off = document.createElement('canvas'); off.width = W; off.height = Math.ceil(H);
  const octx = off.getContext('2d', { willReadFrequently: true });
  const path = geoPath(proj, octx);
  octx.translate(0, -y0);
  countries.forEach((f, i) => { octx.beginPath(); path(f); octx.fillStyle = `rgb(${(i + 1) & 255},${(i + 1) >> 8},0)`; octx.fill(); });
  const px = octx.getImageData(0, 0, off.width, off.height).data;
  const dots = [];
  for (let y = STEP / 2; y < H; y += STEP) for (let x = STEP / 2; x < W; x += STEP) {
    const k = (Math.floor(y) * off.width + Math.floor(x)) * 4;
    if (px[k + 3] > 200) dots.push({ x, y, c: px[k] + (px[k + 1] << 8) - 1 });
  }

  /* layers */
  root.innerHTML = `<canvas class="wm-dots"></canvas>
    <svg class="wm-svg" viewBox="0 0 ${W} ${H.toFixed(1)}" preserveAspectRatio="none"><g class="wm-arcs"></g><g class="wm-pin"></g></svg>
    <div class="wm-chips"></div><div class="wm-tip" aria-live="polite"></div>`;
  const cv = root.querySelector('canvas'), ctx = cv.getContext('2d');
  const arcs = root.querySelector('.wm-arcs'), pinG = root.querySelector('.wm-pin'), chipBox = root.querySelector('.wm-chips'), tip = root.querySelector('.wm-tip');
  const pct = ([x, y]) => [x / W * 100 + '%', y / H * 100 + '%'];

  const [hx, hy] = P(hub.ll);
  if (hub.el) { hub.el.style.left = pct([hx, hy])[0]; hub.el.style.top = pct([hx, hy])[1]; root.appendChild(hub.el); }

  const items = cities.map(([name, short, ll, below], i) => {
    const [x, y] = P(ll);
    const d = Math.hypot(x - hx, y - hy), mx = (x + hx) / 2, my = (y + hy) / 2 - d * .32;
    const arc = document.createElementNS(SVGNS, 'path');
    arc.setAttribute('d', `M${hx} ${hy} Q${mx} ${my} ${x} ${y}`); arc.setAttribute('pathLength', '1');
    arcs.appendChild(arc);
    const chip = document.createElement('span');
    chip.className = 'wm-chip' + (below ? ' dn' : '');
    chip.innerHTML = `<i></i><span class="fl">${name}</span><span class="sh">${short}</span>`;
    [chip.style.left, chip.style.top] = pct([x, y]);
    chipBox.appendChild(chip);
    return { arc, chip, t: i / cities.length };
  });

  /* draw dots; the picked country glows orange */
  let pick = -1, glow = 0, raf = 0, last = 0;
  function draw(now = performance.now()) {
    raf = 0;
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
    glow += ((pick >= 0 ? 1 : 0) - glow) * (1 - Math.exp(-dt * 8));
    const dpr = Math.min(2, devicePixelRatio || 1), cw = root.clientWidth, ch = root.clientHeight;
    if (cv.width !== Math.round(cw * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); }
    ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const r = Math.max(1.25, 1.9 * W / cw);
    ctx.fillStyle = '#CFCFD6';
    ctx.beginPath(); dots.forEach(d => { if (d.c !== pick) { ctx.moveTo(d.x + r, d.y); ctx.arc(d.x, d.y, r, 0, 6.2832); } }); ctx.fill();
    if (pick >= 0) {
      ctx.fillStyle = `rgba(255,111,0,${(.25 + .75 * glow).toFixed(3)})`;
      ctx.beginPath(); dots.forEach(d => { if (d.c === pick) { ctx.moveTo(d.x + r * 1.15, d.y); ctx.arc(d.x, d.y, r * 1.15, 0, 6.2832); } }); ctx.fill();
    }
    if (Math.abs((pick >= 0 ? 1 : 0) - glow) > .01) raf = requestAnimationFrame(draw);
  }
  const redraw = () => { if (!raf) raf = requestAnimationFrame(draw); };
  new ResizeObserver(redraw).observe(root);

  /* click / tap: arrow + country name */
  root.addEventListener('click', e => {
    if (e.target.closest('a,button')) return;
    const b = root.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width * W, y = (e.clientY - b.top) / b.height * H;
    const ll = proj.invert([x, y + y0]);
    const i = ll ? countries.findIndex(f => geoContains(f, ll)) : -1;
    pick = i; redraw();
    const flip = x > W * .7, dx = flip ? 70 : -70, dy = -64;
    pinG.innerHTML = '';
    const g = document.createElementNS(SVGNS, 'g'); g.setAttribute('class', 'wm-arrow' + (i < 0 ? ' sea' : ''));
    g.innerHTML = `<circle class="rip" cx="${x}" cy="${y}" r="5"/><circle class="pt" cx="${x}" cy="${y}" r="3.2"/>` +
      (i < 0 ? '' : `<path class="ln" pathLength="1" d="M${x + dx} ${y + dy} Q${x + dx * .15} ${y + dy * .9} ${x + (flip ? 5 : -5)} ${y - 6}"/>` +
        `<path class="hd" d="M${x + (flip ? 5 : -5)} ${y - 6} l${flip ? 9 : -9} -3 M${x + (flip ? 5 : -5)} ${y - 6} l${flip ? 2 : -2} -9"/>`);
    pinG.appendChild(g);
    if (i >= 0) {
      const n = countries[i].properties.name;
      tip.textContent = NAMES[n] || n;
      tip.className = 'wm-tip on' + (flip ? ' r' : '');
      tip.style.left = (x + dx) / W * 100 + '%'; tip.style.top = (y + dy) / H * 100 + '%';
    } else tip.className = 'wm-tip';
  });

  function setProgress(k) {
    let n = 0;
    items.forEach(it => {
      const v = Math.max(0, Math.min(1, (k - it.t * .85) / .15));
      if (v > .5) n++;
      it.arc.style.setProperty('--l', v.toFixed(3));
      it.chip.style.setProperty('--c', v.toFixed(3));
    });
    return n;
  }
  draw();
  return { setProgress };
}
