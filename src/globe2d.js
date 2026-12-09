/*
 * Light dotted globe for phones (the "circular" map in "The idea").
 *  - Land dots on an orthographic sphere, drawn on a 2D canvas (no WebGL).
 *  - Routes lift out of Dubai to investor cities; setProgress(0..1) draws them and turns the globe
 *    from Europe and the Americas across to Asia-Pacific.
 *  - Drag sideways to spin (with inertia); tap a country to see its name.
 * Built with esbuild into shared/js/worldmap.js (npm run build).
 */
import { geoEquirectangular, geoOrthographic, geoPath, geoContains, geoInterpolate, geoDistance } from 'd3-geo';
import { feature } from 'topojson-client';
import world from 'world-atlas/countries-110m.json';
import { NAMES } from './names.js';

const RAD = Math.PI / 180;
const TILT = 16;                                  // look at the globe a little from the north
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function mountGlobe(root, { hub, cities, label }) {
  const countries = feature(world, world.objects.countries).features.filter(f => f.properties.name !== 'Antarctica');

  /* land dots on the sphere: equal-ish spacing, tagged with their country via an equirectangular raster */
  const RW = 1440, RH = 720;
  const off = document.createElement('canvas'); off.width = RW; off.height = RH;
  const octx = off.getContext('2d', { willReadFrequently: true });
  const eq = geoEquirectangular().scale(RW / (2 * Math.PI)).translate([RW / 2, RH / 2]);
  const ep = geoPath(eq, octx);
  countries.forEach((f, i) => { octx.beginPath(); ep(f); octx.fillStyle = `rgb(${(i + 1) & 255},${(i + 1) >> 8},0)`; octx.fill(); });
  const px = octx.getImageData(0, 0, RW, RH).data;
  const dots = [];
  const STEP = 2.1;
  for (let lat = -56; lat <= 80; lat += STEP) {
    const dl = STEP / Math.max(.2, Math.cos(lat * RAD));
    for (let lon = -180; lon < 180; lon += dl) {
      const [x, y] = eq([lon, lat]);
      const k = (Math.floor(y) * RW + Math.floor(x)) * 4;
      if (px[k + 3] > 200) dots.push({ l: lon * RAD, cp: Math.cos(lat * RAD), sp: Math.sin(lat * RAD), c: px[k] + (px[k + 1] << 8) - 1 });
    }
  }

  root.innerHTML = '<canvas class="wg-cv"></canvas><div class="wm-tip" aria-live="polite"></div>';
  const cv = root.querySelector('canvas'), ctx = cv.getContext('2d'), tip = root.querySelector('.wm-tip');
  if (label) root.appendChild(label);
  const font = getComputedStyle(document.body).fontFamily;
  const base = document.createElement('canvas'), bctx = base.getContext('2d'); let baseKey = '';

  const routes = cities.map(([name, short, ll], i) => {
    const ip = geoInterpolate(hub, ll), d = geoDistance(hub, ll);
    const pts = []; for (let k = 0; k <= 48; k++) pts.push(ip(k / 48));
    return { short, ll, pts, ip, dur: 1.6 + d * .5, lift: .03 + d * .075, near: d < .2, t: i / cities.length, v: 0 };
  });

  /* view state: centre longitude follows the scroll; drag adds a spin that eases back */
  const S = { lon: 40, target: 40, spin: 0, vel: 0, prog: 0, pick: -1, glow: 0, t: 0, drag: null, tipLL: null };
  let R = 0, cx = 0, cy = 0, dpr = 1, raf = 0, last = 0, live = true;

  function size() {
    dpr = Math.min(2, devicePixelRatio || 1);
    const w = root.clientWidth, h = root.clientHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    R = Math.min(w, h) * .43; cx = w / 2; cy = h / 2;
  }

  const view = () => [S.lon + S.spin, TILT];
  function proj(lam, cp, sp, l0, c0, s0) {        // orthographic; returns [x, y, cosc] relative to the centre (unit sphere)
    const dl = lam - l0, cd = Math.cos(dl);
    return [cp * Math.sin(dl), c0 * sp - s0 * cp * cd, s0 * sp + c0 * cp * cd];
  }

  function draw(now) {
    raf = 0;
    if (!cv.width || !cv.height) { last = 0; return; }   // hidden (desktop shows the flat map)
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now; S.t += dt;
    S.lon += (S.target - S.lon) * (1 - Math.exp(-dt * 5));
    if (!S.drag) { S.spin += S.vel * dt; S.vel *= Math.pow(.04, dt); }
    S.glow += ((S.pick >= 0 ? 1 : 0) - S.glow) * (1 - Math.exp(-dt * 8));

    const [vl, vp] = view(), l0 = vl * RAD, c0 = Math.cos(vp * RAD), s0 = Math.sin(vp * RAD);
    // the globe body and land dots only change when the view turns: draw them to a cached layer
    const key = `${vl.toFixed(3)}|${S.pick}|${S.glow.toFixed(2)}|${cv.width}`;
    if (key !== baseKey) {
      baseKey = key;
      if (base.width !== cv.width || base.height !== cv.height) { base.width = cv.width; base.height = cv.height; }
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bctx.clearRect(0, 0, base.width, base.height);

      // sphere body: soft light ball with an orange rim glow
      const halo = bctx.createRadialGradient(cx, cy, R * .9, cx, cy, R * 1.22);
      halo.addColorStop(0, 'rgba(255,111,0,.06)'); halo.addColorStop(1, 'rgba(255,111,0,0)');
      bctx.fillStyle = halo; bctx.beginPath(); bctx.arc(cx, cy, R * 1.22, 0, 6.2832); bctx.fill();
      const body = bctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R);
      body.addColorStop(0, '#FFFFFF'); body.addColorStop(.7, '#F6F6F8'); body.addColorStop(1, '#E9E9EE');
      bctx.fillStyle = body; bctx.beginPath(); bctx.arc(cx, cy, R, 0, 6.2832); bctx.fill();
      bctx.strokeStyle = 'rgba(0,0,0,.06)'; bctx.lineWidth = 1; bctx.stroke();

      // land dots: two depth bands so the limb fades away
      const r = Math.max(1, R / 120);
      const front = new Path2D(), limb = new Path2D(), hot = new Path2D();
      for (const d of dots) {
        const [x, y, z] = proj(d.l, d.cp, d.sp, l0, c0, s0);
        if (z <= 0) continue;
        const X = cx + x * R, Y = cy - y * R, rr = r * (.55 + .45 * z);
        const p = d.c === S.pick ? hot : z > .35 ? front : limb;
        p.moveTo(X + rr, Y); p.arc(X, Y, rr, 0, 6.2832);
      }
      bctx.fillStyle = 'rgba(150,150,160,.42)'; bctx.fill(limb);
      bctx.fillStyle = '#B9B9C2'; bctx.fill(front);
      if (S.pick >= 0) { bctx.fillStyle = `rgba(255,111,0,${(.3 + .7 * S.glow).toFixed(3)})`; bctx.fill(hot); }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(base, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // routes: lifted great circles, drawn in with progress; a light runs along each finished route
    const P = ([lon, lat], h = 1) => {
      const [x, y, z] = proj(lon * RAD, Math.cos(lat * RAD), Math.sin(lat * RAD), l0, c0, s0);
      return { X: cx + x * R * h, Y: cy - y * R * h, on: z > 0 || (z > -.12 && (x * x + y * y) * h * h > 1), z };
    };
    ctx.lineCap = 'round';
    for (const rt of routes) {
      if (rt.v <= 0) continue;
      const n = Math.max(1, Math.round(rt.v * (rt.pts.length - 1)));
      const seg = [];
      for (let k = 0; k <= n; k++) seg.push(P(rt.pts[k], 1 + rt.lift * Math.sin(Math.PI * k / (rt.pts.length - 1))));
      for (const [w, a] of [[1.3, .62]]) {
        ctx.strokeStyle = `rgba(255,111,0,${a})`; ctx.lineWidth = w; ctx.beginPath();
        let pen = false;
        for (const q of seg) { if (!q.on) { pen = false; continue; } if (pen) ctx.lineTo(q.X, q.Y); else { ctx.moveTo(q.X, q.Y); pen = true; } }
        ctx.stroke();
      }
      if (rt.v >= 1) {
        const end = P(rt.ll);
        if (end.z > 0) {
          const pulse = (S.t * .55 + rt.t) % 1;
          ctx.strokeStyle = `rgba(255,111,0,${(.3 * (1 - pulse)).toFixed(3)})`; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(end.X, end.Y, 4 + pulse * 7, 0, 6.2832); ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(end.X, end.Y, 3, 0, 6.2832); ctx.fill();
          ctx.strokeStyle = 'rgba(255,111,0,.75)'; ctx.lineWidth = 1.2; ctx.stroke();
          // city code chip (not for cities right beside the hub)
          if (!rt.near) {
          ctx.font = `500 11px ${font}`;
          const tw = ctx.measureText(rt.short).width, bx = end.X + 8, by = end.Y - 20;
          ctx.globalAlpha = Math.min(1, end.z * 3);
          ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.beginPath(); ctx.roundRect(bx, by, tw + 14, 19, 9.5); ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,.06)'; ctx.lineWidth = 1; ctx.stroke();
          ctx.fillStyle = '#141414'; ctx.fillText(rt.short, bx + 7, by + 13.5);
          ctx.globalAlpha = 1;
          }
        }
        if (!reduced) {
          // a light glides along the route at an even pace (continuous position, eased at both ends), then rests
          const cyc = (S.t + rt.t * 2.3) % (rt.dur + .9), u = Math.min(1, cyc / rt.dur);
          const e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
          if (u < 1) {
            const q = P(rt.ip(e), 1 + rt.lift * Math.sin(Math.PI * e));
            if (q.on) {
              ctx.globalAlpha = Math.sin(Math.PI * u);
              ctx.fillStyle = 'rgba(255,111,0,.18)'; ctx.beginPath(); ctx.arc(q.X, q.Y, 5, 0, 6.2832); ctx.fill();
              ctx.fillStyle = '#FF8A2B'; ctx.beginPath(); ctx.arc(q.X, q.Y, 2.2, 0, 6.2832); ctx.fill();
              ctx.globalAlpha = 1;
            }
          }
        }
      }
    }

    // hub: glowing Dubai
    const h = P(hub);
    if (h.z > 0) {
      const s = 1 + Math.sin(S.t * 3) * .12;
      const g = ctx.createRadialGradient(h.X, h.Y, 0, h.X, h.Y, 20 * s);
      g.addColorStop(0, 'rgba(255,140,40,.22)'); g.addColorStop(1, 'rgba(255,111,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h.X, h.Y, 20 * s, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#FF6F00'; ctx.beginPath(); ctx.arc(h.X, h.Y, 4.5, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    }
    if (label) { label.style.left = h.X + 'px'; label.style.top = h.Y + 'px'; label.style.opacity = h.z > .15 ? 1 : 0; }
    if (S.tipLL) { const q = P(S.tipLL); tip.style.left = q.X + 'px'; tip.style.top = q.Y + 'px'; if (q.z <= 0) { tip.className = 'wm-tip'; S.tipLL = null; S.pick = -1; } }

    const moving = Math.abs(S.target - S.lon) > .01 || Math.abs(S.vel) > .05 || S.drag || Math.abs((S.pick >= 0 ? 1 : 0) - S.glow) > .01;
    const animated = !reduced && routes.some(rt => rt.v > 0);
    if (live && (moving || animated)) raf = requestAnimationFrame(draw); else last = 0;
  }
  const wake = () => { if (!raf && live) raf = requestAnimationFrame(draw); };

  new ResizeObserver(() => { size(); wake(); }).observe(root);
  new IntersectionObserver(([e]) => { live = e.isIntersecting && root.offsetParent !== null; if (live) wake(); }).observe(root);

  /* drag to spin (sideways only; vertical swipes keep scrolling the page); tap to name a country */
  cv.style.touchAction = 'pan-y';
  cv.addEventListener('pointerdown', e => { S.drag = { x: e.clientX, y: e.clientY, sx: e.clientX, t: performance.now() }; S.vel = 0; cv.setPointerCapture(e.pointerId); wake(); });
  cv.addEventListener('pointermove', e => {
    if (!S.drag) return;
    const dx = e.clientX - S.drag.x, now = performance.now(), dtm = Math.max(1, now - S.drag.t);
    S.spin -= dx * 90 / R; S.vel = -dx * 90 / R / (dtm / 1000) * .6;
    S.drag.x = e.clientX; S.drag.t = now;
  });
  const end = e => {
    if (!S.drag) return;
    const tap = Math.abs(e.clientX - S.drag.sx) < 6 && Math.abs(e.clientY - S.drag.y) < 6;
    S.drag = null; wake();
    if (tap) pickAt(e);
  };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', () => { S.drag = null; });

  function pickAt(e) {
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    if ((x - cx) ** 2 + (y - cy) ** 2 > R * R) { S.pick = -1; S.tipLL = null; tip.className = 'wm-tip'; wake(); return; }
    const [vl, vp] = view();
    const ll = geoOrthographic().rotate([-vl, -vp]).scale(R).translate([cx, cy]).invert([x, y]);
    const i = ll ? countries.findIndex(f => geoContains(f, ll)) : -1;
    S.pick = i;
    if (i >= 0) {
      const n = countries[i].properties.name;
      tip.textContent = NAMES[n] || n; tip.className = 'wm-tip on g'; S.tipLL = ll;
    } else { tip.className = 'wm-tip'; S.tipLL = null; }
    wake();
  }

  function setProgress(k) {
    S.prog = k;
    // turn: Europe and Africa → the Americas on the left limb → across to Asia-Pacific
    S.target = k < .45 ? 40 - 40 * (k / .45) : 85 * ((k - .45) / .55);
    let n = 0;
    routes.forEach(rt => { rt.v = Math.max(0, Math.min(1, (k - rt.t * .85) / .15)); if (rt.v > .5) n++; });
    wake();
    return n;
  }

  size(); wake();
  return { setProgress };
}
