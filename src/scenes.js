/*
 * Real-time 3D for the TEO investor landing page.
 *  - mountJet(canvas):   a procedural airliner (built from Three.js primitives, no external model file)
 *  - mountGlobe(canvas): a dotted night globe with routes flying out of Dubai
 *
 * Built with esbuild into shared/js/scenes.js (see package.json → npm run build).
 * Every scene pauses when its canvas is off-screen, and honours prefers-reduced-motion.
 */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, Object3D,
  LatheGeometry, ExtrudeGeometry, CylinderGeometry, SphereGeometry, BoxGeometry, ConeGeometry,
  TorusGeometry, CircleGeometry, BufferGeometry, Float32BufferAttribute, TubeGeometry, RingGeometry,
  Shape, Vector2, Vector3, QuadraticBezierCurve3, CatmullRomCurve3, Color,
  MeshStandardMaterial, MeshBasicMaterial, PointsMaterial, ShaderMaterial,
  Points, AmbientLight, HemisphereLight, DirectionalLight, PointLight,
  AdditiveBlending, BackSide, DoubleSide, CanvasTexture, Sprite, SpriteMaterial,
  ACESFilmicToneMapping, SRGBColorSpace, MathUtils
} from 'three';

const ORANGE = 0xff6f00, ORANGE_HI = 0xff8a2b, INK = 0x222222;
const REDUCED = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp01 = t => Math.min(1, Math.max(0, t));
const ease = t => 1 - Math.pow(1 - t, 3);
const eio = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ---------------------------------------------------------------- shared helpers */

function makeRenderer(canvas) {
  const r = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  r.toneMapping = ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  r.outputColorSpace = SRGBColorSpace;
  r.setClearColor(0x000000, 0);
  return r;
}

/** Drive a render loop that only runs while the canvas is on screen and the tab is visible. */
function loop(canvas, renderer, camera, tick) {
  let raf = 0, last = 0, visible = true, inView = true;
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const frame = now => {
    raf = 0;
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016);
    last = now;
    tick(dt, now / 1000);
    if (inView && visible) raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf && inView && visible) { last = 0; raf = requestAnimationFrame(frame); } };
  new ResizeObserver(() => { resize(); wake(); }).observe(canvas);
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; wake(); }, { rootMargin: '120px' }).observe(canvas);
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; wake(); });
  resize();
  wake();
  return { wake, resize };
}

function glowTexture(inner = 'rgba(255,170,90,1)', mid = 'rgba(255,111,0,.55)') {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, inner);
  grd.addColorStop(.25, mid);
  grd.addColorStop(1, 'rgba(255,111,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/* ---------------------------------------------------------------- the airliner */

/** Builds a stylised twin-engine airliner. Nose points to +X, up is +Y, span along Z. Length ≈ 10 units. */
export function buildAirliner() {
  const plane = new Group();
  const white = new MeshStandardMaterial({ color: 0xf4f4f2, roughness: .38, metalness: .12 });
  const grey = new MeshStandardMaterial({ color: 0xc9c9c9, roughness: .5, metalness: .35 });
  const dark = new MeshStandardMaterial({ color: 0x15171a, roughness: .25, metalness: .6 });
  const orange = new MeshStandardMaterial({ color: ORANGE, roughness: .45, metalness: .05, emissive: 0x3a1400, emissiveIntensity: .35 });

  // Fuselage: a lathe profile, then the tail cone is swept upwards like a real airliner.
  const prof = [
    [0.0, -5.0], [0.07, -4.98], [0.17, -4.7], [0.3, -4.2], [0.44, -3.4], [0.53, -2.6], [0.56, -1.8],
    [0.56, 3.2], [0.54, 3.7], [0.49, 4.15], [0.4, 4.5], [0.28, 4.78], [0.14, 4.95], [0.0, 5.02]
  ].map(([r, y]) => new Vector2(r, y));
  const fus = new LatheGeometry(prof, 48);
  fus.rotateZ(-Math.PI / 2); // lathe Y axis → X axis (nose at +X)
  const p = fus.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    if (x < -2.2) { const k = (-2.2 - x) / 2.8; p.setY(i, p.getY(i) + k * k * .42); } // upswept tail
    if (x > 3.4) { const k = (x - 3.4) / 1.6; p.setY(i, p.getY(i) - k * k * .1); }   // nose droops a touch
  }
  fus.computeVertexNormals();
  plane.add(new Mesh(fus, white));

  // Belly fairing where the wing meets the body
  const fair = new SphereGeometry(1, 32, 16);
  fair.scale(1.9, .32, .6);
  const fairM = new Mesh(fair, white);
  fairM.position.set(.1, -.38, 0);
  plane.add(fairM);

  // Cheat line: a thin orange stripe along the body
  const stripe = new CylinderGeometry(.562, .562, 6.2, 48, 1, true, Math.PI * .42, Math.PI * .16);
  stripe.rotateZ(-Math.PI / 2);
  const st1 = new Mesh(stripe, orange); st1.position.x = .45; st1.scale.set(1, 1, 1);
  plane.add(st1);
  const st2 = st1.clone(); st2.rotation.x = Math.PI; plane.add(st2);

  // Wings: one swept planform for both sides, extruded and bevelled, with dihedral.
  const wing = new Shape();
  [[1.25, 0], [-1.35, 5.4], [-1.95, 5.45], [-1.05, 1.7], [-1.1, .5], [-1.1, -.5], [-1.05, -1.7], [-1.95, -5.45], [-1.35, -5.4]]
    .forEach(([x, z], i) => (i ? wing.lineTo(x, z) : wing.moveTo(x, z)));
  wing.closePath();
  const wg = new ExtrudeGeometry(wing, { depth: .07, bevelEnabled: true, bevelThickness: .035, bevelSize: .04, bevelSegments: 3, curveSegments: 4 });
  wg.rotateX(Math.PI / 2);
  const wp = wg.attributes.position;
  for (let i = 0; i < wp.count; i++) wp.setY(i, wp.getY(i) + Math.abs(wp.getZ(i)) * .085);
  wg.computeVertexNormals();
  const wingM = new Mesh(wg, white);
  wingM.position.set(.2, -.24, 0);
  plane.add(wingM);

  // Winglets
  [-1, 1].forEach(s => {
    const wl = new Shape();
    wl.moveTo(0, 0); wl.lineTo(-.45, .62); wl.lineTo(-.68, .62); wl.lineTo(-.62, 0); wl.closePath();
    const g = new ExtrudeGeometry(wl, { depth: .03, bevelEnabled: false });
    const m = new Mesh(g, orange);
    m.position.set(-1.33, .2, s * 5.42 - .015);
    m.rotation.x = s * -.18;
    plane.add(m);
  });

  // Horizontal stabilisers
  const hs = new Shape();
  [[-3.55, 0], [-4.45, 2.05], [-4.85, 2.05], [-4.55, .3], [-4.55, -.3], [-4.85, -2.05], [-4.45, -2.05]]
    .forEach(([x, z], i) => (i ? hs.lineTo(x, z) : hs.moveTo(x, z)));
  hs.closePath();
  const hg = new ExtrudeGeometry(hs, { depth: .05, bevelEnabled: true, bevelThickness: .02, bevelSize: .025, bevelSegments: 2 });
  hg.rotateX(Math.PI / 2);
  const hsp = hg.attributes.position;
  for (let i = 0; i < hsp.count; i++) hsp.setY(i, hsp.getY(i) + Math.abs(hsp.getZ(i)) * .07);
  hg.computeVertexNormals();
  const hsM = new Mesh(hg, white);
  hsM.position.y = .3;
  plane.add(hsM);

  // Vertical fin, in TheBlock orange
  const fin = new Shape();
  [[-3.15, .3], [-4.45, 2.45], [-5.0, 2.45], [-4.9, .3]].forEach(([x, y], i) => (i ? fin.lineTo(x, y) : fin.moveTo(x, y)));
  fin.closePath();
  const fg = new ExtrudeGeometry(fin, { depth: .06, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 2 });
  fg.translate(0, 0, -.03);
  plane.add(new Mesh(fg, orange));
  // The square brand mark on the fin
  const mark = new Mesh(new BoxGeometry(.34, .34, .13), white);
  mark.position.set(-4.35, 1.45, 0);
  plane.add(mark);

  // Engines: open nacelle + fan + exhaust cone + pylon + an emissive ring for the glow
  const glows = [];
  [-1, 1].forEach(s => {
    const eng = new Group();
    const nac = new CylinderGeometry(.33, .27, 1.35, 40, 1, true);
    nac.rotateZ(Math.PI / 2);
    eng.add(new Mesh(nac, new MeshStandardMaterial({ color: 0xf0f0ee, roughness: .35, metalness: .2, side: DoubleSide })));
    const lip = new TorusGeometry(.32, .035, 12, 40); lip.rotateY(Math.PI / 2);
    const lipM = new Mesh(lip, grey); lipM.position.x = .675; eng.add(lipM);
    const fan = new CircleGeometry(.3, 32); fan.rotateY(Math.PI / 2);
    const fanM = new Mesh(fan, dark); fanM.position.x = .6; eng.add(fanM);
    const spin = new ConeGeometry(.09, .2, 20); spin.rotateZ(-Math.PI / 2);
    const spinM = new Mesh(spin, grey); spinM.position.x = .68; eng.add(spinM);
    const cone = new ConeGeometry(.17, .55, 24); cone.rotateZ(Math.PI / 2);
    const coneM = new Mesh(cone, grey); coneM.position.x = -.88; eng.add(coneM);
    const ring = new RingGeometry(.12, .25, 32); ring.rotateY(-Math.PI / 2);
    const ringMat = new MeshBasicMaterial({ color: ORANGE_HI, transparent: true, opacity: .9, side: DoubleSide });
    const ringM = new Mesh(ring, ringMat); ringM.position.x = -.68; eng.add(ringM);
    const pyl = new BoxGeometry(.9, .32, .06);
    const pylM = new Mesh(pyl, white); pylM.position.set(.05, .3, 0); eng.add(pylM);
    const sp = new Sprite(new SpriteMaterial({ map: glowTexture(), color: 0xffffff, blending: AdditiveBlending, transparent: true, depthWrite: false }));
    sp.scale.set(1.3, 1.3, 1); sp.position.x = -1.05; eng.add(sp);
    glows.push({ ring: ringMat, sprite: sp });
    eng.position.set(.55, -.62, s * 1.95);
    plane.add(eng);
  });

  // Passenger windows (instanced) and cockpit windows
  const winG = new SphereGeometry(1, 10, 8);
  const xs = [];
  for (let x = -3.1; x <= 3.5; x += .26) if (Math.abs(x - 1.55) > .2 && Math.abs(x + 2.2) > .2) xs.push(x);
  const wins = new InstancedMesh(winG, dark, xs.length * 2);
  const o = new Object3D();
  let n = 0;
  xs.forEach(x => [-1, 1].forEach(s => {
    o.position.set(x, .16, s * .552);
    o.scale.set(.045, .06, .02);
    o.updateMatrix();
    wins.setMatrixAt(n++, o.matrix);
  }));
  plane.add(wins);
  [[4.42, .2, .26, .16], [4.42, .2, -.26, .16], [4.56, .2, .12, .12], [4.56, .2, -.12, .12]].forEach(([x, y, z, w]) => {
    const g = new BoxGeometry(w, .09, .04);
    const m = new Mesh(g, dark);
    m.position.set(x, y, z);
    m.lookAt(x + 1.2, y + .7, z * 3);
    plane.add(m);
  });
  // Doors (subtle outlines)
  [[3.65, 1], [3.65, -1], [-2.5, 1], [-2.5, -1]].forEach(([x, s]) => {
    const d = new Mesh(new BoxGeometry(.2, .36, .012), grey);
    d.position.set(x, .06, s * .555);
    plane.add(d);
  });

  plane.userData.glows = glows;
  return plane;
}

/**
 * Hero jet. Returns a controller:
 *   setScroll(p)  0 → 1 as the hero scrolls away (the jet climbs out)
 *   takeoff()     plays the departure after a successful boarding
 *   pose          'hero' | 'gate' framing
 */
export function mountJet(canvas, { pose = 'hero', intro = true } = {}) {
  const renderer = makeRenderer(canvas);
  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, .1, 200);
  camera.position.set(0, 1.2, 30);

  scene.add(new AmbientLight(0xffffff, .35));
  scene.add(new HemisphereLight(0xffffff, 0x2a1100, 1.1));
  const key = new DirectionalLight(0xffffff, 2.4); key.position.set(-6, 10, 12); scene.add(key);
  const rim = new DirectionalLight(ORANGE, 3.2); rim.position.set(10, -6, -6); scene.add(rim); // horizon glow from bottom-right
  const fill = new PointLight(ORANGE_HI, 30, 40, 1.6); fill.position.set(6, -5, 6); scene.add(fill);

  const plane = buildAirliner();
  const rig = new Group(); // rig: position + heading; plane inside gets roll/pitch wobble
  rig.add(plane);
  scene.add(rig);

  const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  window.addEventListener('pointermove', e => {
    ptr.x = e.clientX / innerWidth * 2 - 1;
    ptr.y = e.clientY / innerHeight * 2 - 1;
  }, { passive: true });

  const state = { t: 0, intro: intro && !REDUCED ? 0 : 1, scroll: 0, sScroll: 0, take: -1 };
  const isPhone = () => canvas.clientWidth < 810;

  function place(dt) {
    const phone = isPhone();
    // smoothed scroll so the climb-out glides
    state.sScroll += (state.scroll - state.sScroll) * (1 - Math.exp(-dt * 6));
    ptr.sx += (ptr.x - ptr.sx) * (1 - Math.exp(-dt * 3));
    ptr.sy += (ptr.y - ptr.sy) * (1 - Math.exp(-dt * 3));

    const base = pose === 'gate'
      ? { x: phone ? -2 : -7, y: phone ? 1 : -1.5, z: 0, s: phone ? .5 : .7, yaw: -.62 }
      : { x: phone ? .3 : 2.6, y: phone ? 2.4 : 1.3, z: 0, s: phone ? .62 : 1, yaw: -.58 };

    // intro: glide in from far left / behind, banking
    const it = eio(clamp01(state.intro));
    const ix = MathUtils.lerp(-26, base.x, it), iy = MathUtils.lerp(-4, base.y, it), iz = MathUtils.lerp(-30, base.z, it);
    // scroll climb-out (up and to the right, nose up)
    const c = ease(state.sScroll);
    let x = ix + c * 16, y = iy + c * 9, z = iz - c * 6;
    let pitch = c * .32, roll = (1 - it) * -.35 + c * -.12;
    // take-off after boarding
    if (state.take >= 0) {
      const k = eio(clamp01(state.take));
      x += k * 30; y += k * 12; z -= k * 10;
      pitch += Math.sin(Math.min(1, state.take * 1.6) * Math.PI / 2) * .28;
    }
    const bob = REDUCED ? 0 : Math.sin(state.t * 1.1) * .12;
    rig.position.set(x, y + bob, z);
    rig.scale.setScalar(base.s);
    rig.rotation.set(0, base.yaw + ptr.sx * .12, 0);
    plane.rotation.set(
      roll + (REDUCED ? 0 : Math.sin(state.t * .7) * .035) - ptr.sx * .05,
      0,
      pitch + (REDUCED ? 0 : Math.sin(state.t * .9 + 1) * .02) - ptr.sy * .04
    );
    // engine glow breathes
    const g = .75 + (REDUCED ? 0 : Math.sin(state.t * 6) * .08) + (state.take > 0 ? .5 : 0);
    plane.userData.glows.forEach(({ ring, sprite }) => {
      ring.opacity = Math.min(1, g);
      sprite.scale.setScalar(1.2 * g + (state.take > 0 ? 1 : 0));
    });
  }

  const L = loop(canvas, renderer, camera, dt => {
    state.t += dt;
    if (state.intro < 1) state.intro = Math.min(1, state.intro + dt / 2.6);
    if (state.take >= 0 && state.take < 1) state.take = Math.min(1, state.take + dt / 2.8);
    place(dt);
    renderer.render(scene, camera);
  });

  return {
    setScroll(p) { state.scroll = clamp01(p); L.wake(); },
    takeoff() { state.take = 0; L.wake(); },
    reset() { state.take = -1; L.wake(); },
    replayIntro() { if (!REDUCED) state.intro = 0; L.wake(); }
  };
}

/* ---------------------------------------------------------------- the globe */

const DUBAI = [25.2, 55.27];
export const CITIES = {
  London: [51.5, -.12], 'New York': [40.71, -74], Singapore: [1.35, 103.8], Vienna: [48.2, 16.37],
  Zurich: [47.37, 8.54], 'Hong Kong': [22.3, 114.17], Riyadh: [24.71, 46.67], Mumbai: [19.07, 72.88],
  Frankfurt: [50.11, 8.68], Tokyo: [35.68, 139.69]
};

function ll2v(lat, lon, r) {
  const phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180;
  return new Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
}

function dotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.beginPath(); g.arc(32, 32, 26, 0, Math.PI * 2); g.fill();
  const t = new CanvasTexture(c);
  return t;
}

export async function mountGlobe(canvas, { dotsUrl, routes = Object.keys(CITIES) } = {}) {
  const renderer = makeRenderer(canvas);
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, .1, 100);
  camera.position.set(0, 0, 9.2);
  const R = 2.2;

  const world = new Group();
  scene.add(world);

  // Dark core occludes the dots on the far side
  world.add(new Mesh(new SphereGeometry(R * .995, 64, 48), new MeshBasicMaterial({ color: 0x0b0b0b })));

  // Fresnel atmosphere (orange rim, like TOC's horizon glow)
  const atm = new ShaderMaterial({
    transparent: true, blending: AdditiveBlending, side: BackSide, depthWrite: false,
    uniforms: { c: { value: new Color(ORANGE) } },
    vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 c; varying vec3 vN; void main(){ float d = -dot(vN, vec3(0.,0.,1.)); float i = pow(clamp(d / .6, 0., 1.), 3.) * .75; gl_FragColor = vec4(c * i, i); }'
  });
  const atmM = new Mesh(new SphereGeometry(R * 1.22, 64, 48), atm);
  scene.add(atmM);

  // Land dots
  let dots = [];
  try { dots = await (await fetch(dotsUrl)).json(); } catch (e) { /* globe still shows routes */ }
  const pos = [], col = [];
  const cA = new Color(0x8a8a8a), cB = new Color(ORANGE);
  for (let i = 0; i < dots.length; i += 2) {
    const lat = dots[i] / 10, lon = dots[i + 1] / 10;
    const v = ll2v(lat, lon, R);
    pos.push(v.x, v.y, v.z);
    // dots near Dubai warm up to orange
    const d = Math.hypot(lat - DUBAI[0], (lon - DUBAI[1]) * Math.cos(lat * Math.PI / 180));
    const k = clamp01(1 - d / 22);
    const cc = cA.clone().lerp(cB, k * k);
    col.push(cc.r, cc.g, cc.b);
  }
  const dg = new BufferGeometry();
  dg.setAttribute('position', new Float32BufferAttribute(pos, 3));
  dg.setAttribute('color', new Float32BufferAttribute(col, 3));
  world.add(new Points(dg, new PointsMaterial({ size: .045, map: dotTexture(), vertexColors: true, transparent: true, alphaTest: .4, sizeAttenuation: true })));

  // Hub + routes
  const hub = ll2v(...DUBAI, R);
  const hubM = new Mesh(new SphereGeometry(.05, 16, 12), new MeshBasicMaterial({ color: ORANGE_HI }));
  hubM.position.copy(hub);
  world.add(hubM);
  const hubGlow = new Sprite(new SpriteMaterial({ map: glowTexture(), blending: AdditiveBlending, transparent: true, depthWrite: false }));
  hubGlow.position.copy(hub).multiplyScalar(1.01);
  hubGlow.scale.setScalar(.7);
  world.add(hubGlow);

  const arcMat = new MeshBasicMaterial({ color: ORANGE, transparent: true, opacity: .85 });
  const arcs = routes.filter(n => CITIES[n]).map((name, i) => {
    const to = ll2v(...CITIES[name], R);
    const mid = hub.clone().add(to).multiplyScalar(.5);
    const lift = R + hub.distanceTo(to) * .26;
    mid.normalize().multiplyScalar(lift);
    const curve = new QuadraticBezierCurve3(hub.clone(), mid, to);
    const geo = new TubeGeometry(curve, 64, .009, 6, false);
    const mesh = new Mesh(geo, arcMat);
    geo.setDrawRange(0, 0);
    world.add(mesh);
    const city = new Mesh(new SphereGeometry(.03, 12, 8), new MeshBasicMaterial({ color: 0xffffff }));
    city.position.copy(to);
    world.add(city);
    const ring = new Mesh(new RingGeometry(.05, .065, 32), new MeshBasicMaterial({ color: ORANGE_HI, transparent: true, side: DoubleSide }));
    ring.position.copy(to).multiplyScalar(1.002);
    ring.lookAt(to.clone().multiplyScalar(2));
    world.add(ring);
    const jet = new Sprite(new SpriteMaterial({ map: glowTexture('rgba(255,255,255,1)', 'rgba(255,160,80,.7)'), blending: AdditiveBlending, transparent: true, depthWrite: false }));
    jet.scale.setScalar(.16);
    world.add(jet);
    return { curve, geo, ring, jet, delay: i * .22, total: geo.index.count };
  });

  // Face Dubai toward the camera, tilted a little so the northern routes read
  const face = ll2v(...DUBAI, 1);
  const baseY = Math.atan2(face.x, face.z);
  world.rotation.set(.32, -baseY, 0);

  // Drag to spin, with inertia
  let drag = null, vel = 0, spin = 0;
  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x; drag.x = e.clientX;
    vel = dx * .005; spin += vel;
  });
  const end = () => { drag = null; };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  const state = { t: 0, rise: 0, play: 0, started: false };
  const L = loop(canvas, renderer, camera, dt => {
    state.t += dt;
    if (state.started) {
      state.rise = Math.min(1, state.rise + dt / 1.6);
      state.play += dt;
    }
    const r = REDUCED ? 1 : ease(state.rise);
    world.position.y = (1 - r) * -1.4;
    atmM.position.y = world.position.y;
    world.scale.setScalar(.86 + r * .14);
    atmM.scale.setScalar(.86 + r * .14);
    if (!drag) { vel *= Math.pow(.05, dt); spin += vel; if (!REDUCED) spin += dt * .045; }
    world.rotation.y = -baseY + spin;

    arcs.forEach(a => {
      const k = REDUCED ? 1 : clamp01((state.play - .6 - a.delay) / 1.4);
      const n = Math.floor(ease(k) * a.total / 3) * 3;
      a.geo.setDrawRange(0, n);
      a.ring.visible = k > .98;
      const pulse = (state.t * .6 + a.delay) % 1;
      a.ring.scale.setScalar(1 + pulse * 1.6);
      a.ring.material.opacity = (1 - pulse) * .9;
      const loopT = ((state.play - 2 - a.delay) * .18) % 1;
      a.jet.visible = k >= 1 && !REDUCED;
      if (a.jet.visible) a.jet.position.copy(a.curve.getPoint(Math.max(0, loopT)));
    });
    hubGlow.scale.setScalar(.6 + Math.sin(state.t * 3) * .08);
    renderer.render(scene, camera);
  });

  // Start the rise when the canvas first enters the viewport
  new IntersectionObserver(([e], io) => {
    if (e.isIntersecting) { state.started = true; L.wake(); io.disconnect(); }
  }, { threshold: .25 }).observe(canvas);

  return { replay() { state.play = 0; L.wake(); } };
}
