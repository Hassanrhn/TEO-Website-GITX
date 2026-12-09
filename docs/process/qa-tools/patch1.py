import os
os.chdir('/home/user/TEO-Website-GITX')

def rd(p): return open(p).read()
def wr(p, s): open(p, 'w').write(s)

p = 'v1/v1.js'; s = rd(p)
a = s.index('/* departures rows'); b = s.index('/* split words for scroll-greyed text */')
s = s[:a] + "buildBoard($('.board'));\nbuildPartners($$('.partners .mq'));\n\n" + s[b:]
a = s.index('function words(el) {'); b = s.index('const pitchA')
s = s[:a] + s[b:]
s = s.replace("import { mountJet, mountGlobe } from '../shared/js/scenes.js';",
              "import { mountJet, mountGlobe } from '../shared/js/scenes.js';\nimport { buildBoard, buildPartners, words, has3D } from '../shared/js/content.js';")
s = s.replace("""let jet = null, jet2 = null;
const can3D = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
const saveData = navigator.connection && navigator.connection.saveData;
""", "let jet = null, jet2 = null;\nconst can3D = has3D;\n")
s = s.replace("if (can3D && !saveData) {", "if (can3D) {")
wr(p, s)

p = 'v1/v1.css'; s = rd(p)
a = s.index('/* ---------- 10 gate ---------- */'); b = s.index('/* ---------- 11 arrivals ---------- */')
s = s[:a] + """/* ---------- 10 gate ---------- */
.gate{min-height:100vh;padding:96px var(--gut) calc(96px + var(--sheet));z-index:8;display:grid;align-items:center}
.gate .cglow,.gate canvas.stars{position:absolute;inset:0}
.gt-globe{position:absolute;left:-2%;top:50%;width:min(56vw,820px);aspect-ratio:1;transform:translateY(-50%)}
.gt-jet{z-index:2;pointer-events:none;opacity:0;transition:opacity .6s ease}
.gate.boarded .gt-jet{opacity:1}
.gt-in{position:relative;z-index:3;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,520px);align-items:center;gap:48px;width:100%}
.gt-side{grid-column:2;display:flex;flex-direction:column;gap:28px}
.gt-copy{display:flex;flex-direction:column;gap:14px}
.gt-copy .h2{font-size:clamp(44px,4.6vw,64px)}
.gt-dest{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px;position:absolute;left:var(--gut);bottom:calc(64px + var(--sheet));z-index:3}
.gt-dest li{padding:8px 12px;border-radius:999px;font-size:11px;letter-spacing:.1em;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);color:rgba(255,255,255,.75);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.gt-form{width:100%}

""" + s[b:]
s = s.replace("""  .gt-globe{left:50%;top:0;width:120vw;transform:translate(-50%,-8%);opacity:.75}
  .gt-in{grid-template-columns:1fr;padding-top:52vw}
  .gt-form{justify-self:stretch}""", """  .gt-globe{left:50%;top:40px;width:110vw;transform:translateX(-50%);opacity:.8}
  .gt-in{grid-template-columns:1fr;padding-top:62vw}
  .gt-side{grid-column:1}
  .gt-dest{display:none}""")
wr(p, s)

p = 'v1/index.html'; s = rd(p)
a = s.index('  <div class="wrap gt-in">'); b = s.index('<!-- 11 · Arrivals')
s = s[:a] + """  <ul class="gt-dest mono" aria-hidden="true"><li>DXB → LON</li><li>DXB → NYC</li><li>DXB → SIN</li><li>DXB → VIE</li><li>DXB → HKG</li></ul>
  <div class="wrap gt-in">
    <div class="gt-side">
      <div class="gt-copy">
        <span class="lab">Gate · Access</span>
        <h2 class="h2 rv">Final <span class="or">call.</span></h2>
        <p class="lead fx">Enter the referral code from your GTX invitation. Your seat is held for you.</p>
      </div>
      <div class="gt-form"><div data-pass data-cut="#000"></div></div>
    </div>
  </div>
</section>

""" + s[b:]
wr(p, s)

p = 'src/scenes.js'; s = rd(p)
s = s.replace("const lift = R + hub.distanceTo(to) * .42;", "const lift = R + hub.distanceTo(to) * .26;")
s = s.replace("? { x: phone ? 0 : 1.5, y: phone ? 1.5 : .6, z: 0, s: phone ? .7 : .85, yaw: -.62 }",
              "? { x: phone ? -2 : -7, y: phone ? 1 : -1.5, z: 0, s: phone ? .5 : .7, yaw: -.62 }")
wr(p, s)

p = 'shared/css/base.css'; s = rd(p)
s = s.replace(".stamp{position:absolute;right:26px;top:62px;", ".stamp{position:absolute;right:28px;top:150px;")
wr(p, s)
print('patched')
