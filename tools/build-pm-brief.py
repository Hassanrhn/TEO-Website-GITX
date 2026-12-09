#!/usr/bin/env python3
"""Build docs/pm/teo-v1-product-brief.html: a single, self-contained HTML brief for the product manager.

Screens come from docs/handoff/screens/ and are embedded as base64 WebP, so the file can be emailed.
Run from the repository root:  python3 tools/build-pm-brief.py
"""
import base64, html, io, pathlib
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SCREENS = ROOT / 'docs/handoff/screens'
OUT = ROOT / 'docs/pm/teo-v1-product-brief.html'


def img(kind, name, width):
    im = Image.open(SCREENS / kind / f'{name}.webp').convert('RGB')
    im = im.resize((width, round(im.height * width / im.width)))
    buf = io.BytesIO(); im.save(buf, 'WEBP', quality=72)
    return 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()


SECTIONS = [
    ('01-hero', 'Hero', 'Your seat on the cap table.',
     'Sets the promise in one line: invited investors can own real equity in vetted private companies. A large jet with a glowing engine zooms in as you scroll. Buttons: <b>Invest now</b> (opens the code gate) and <b>How it works</b>.'),
    ('02-idea', 'The idea', 'Private companies used to stay private. Now they open to investors worldwide.',
     'Routes draw out of Dubai to 12 investor cities as you scroll, and the company label turns from "Closed" to "Open to investors". Desktop shows a dotted world map; phones show a dotted globe you can spin. Tapping a country shows its name.'),
    ('03-stake', 'Your stake', 'This is your access to owning what you believe in.',
     'Explains a TEO (Tokenised Equity Offering) in plain words: real shares, recorded onchain. An investor pass fills itself in as you scroll.'),
    ('04-journey', 'The journey', 'From local to global, end to end.',
     'The four steps from the Instagram carousel: Get ready → Issue your equity → TheBlock. Street → The TEO goes live. A founders box follows ("Raise faster. Reach further.") with <b>Book your intro call</b>.'),
    ('05-offerings', 'Upcoming offerings', 'A live board of TEOs.',
     'Company names stay hidden until the investor enters a code. A countdown below the table shows when the next offering opens. <i>Placeholder data.</i>'),
    ('06-services', 'Services', 'Everything you need to invest in private companies.',
     'Ten services in two slowly drifting rows, each with a small icon. <i>The list is a draft.</i>'),
    ('07-facts', 'Why invest', 'Built for investors who read the fine print.',
     'Four facts (real equity, reach, licensed custody, minimum ticket) over a growth line that draws as you scroll, with an "Equity" badge at its tip. <i>The figures are placeholders.</i>'),
    ('08-protection', 'Protection', 'Every issuer is vetted, every investor verified.',
     'KYC and AML checks, vetted issuers, onchain records and licensed custody, shown with a gold shield.'),
    ('09-access', 'Access', 'Enter your code.',
     'The referral-code gate over the event photo. Every call to action on the page leads here or to the same gate in a pop-up.'),
    ('11-popup', 'Pop-up gate', 'One action from anywhere.',
     'Every "Invest now" button opens the same gate, which becomes a bottom sheet on phones. A valid code shows "Access granted", explains the next steps and links on to the offering.'),
    ('10-footer', 'Footer', 'Wherever you invest from, the cap table is open.',
     'An arrivals sign, world clocks and links.'),
]

STAGES = [
    ('Brief', 'Landing page for investors invited through GTX, ending at the TEO referral-code gate.'),
    ('Research', 'Design system from TheOrangeCard-Business, motion references, and how the live the-block.com/teo gate works.'),
    ('Storyboard V1', 'Twelve hand-drawn scenes, from invitation to gate, told from the investor\'s seat.'),
    ('Storyboard V2', 'The same story cut to four scrolls, as an alternative.'),
    ('Build', 'Both versions built on one shared system, with 3D, plus single-file previews.'),
    ('Premium pass', 'Imagery and art direction from the inspiration pack: cloud-grey sky, matte jets, night sections.'),
    ('V1 chosen', 'Investor-only wording; flight details, FAQ and itinerary removed; live offerings countdown.'),
    ('Rounds 3–7', 'World map and phone globe, journey cards, smooth scrolling, type and colour refinements, performance.'),
    ('Approved', 'Final V1 accepted as is.'),
]

OPEN = [
    ('Offerings data', 'Real offerings and opening dates for the board and countdown.'),
    ('Services list', 'Confirm the ten services shown.'),
    ('Key figures', 'Confirm "40+ countries" and the "$1,000 minimum ticket".'),
    ('Intro-call link', '"Book your intro call" currently opens an email to investors@the-block.com. Provide a booking link if preferred.'),
    ('Gate mode', 'Decide whether a valid code goes straight to the-block.com/teo, or is checked by the existing WordPress form.'),
    ('Compliance', 'Sign-off on the investment and risk wording.'),
    ('Image licence', 'Some imagery comes from a template pack; license it or replace it before launch.'),
    ('Device testing', 'Tested in Chrome on desktop and an emulated iPhone; still to test in Safari and on real phones.'),
]


def build():
    esc = html.escape
    sec_html = []
    for i, (name, label, title, body) in enumerate(SECTIONS, 1):
        sec_html.append(f'''
    <article class="sec">
      <div class="sec-t"><span class="k">{i:02d} · {esc(label)}</span><h3>{esc(title)}</h3><p>{body}</p></div>
      <figure class="d"><img src="{img('desktop', name, 1100)}" alt="{esc(label)}, desktop"></figure>
      <figure class="m"><img src="{img('mobile', name, 300)}" alt="{esc(label)}, phone"></figure>
    </article>''')
    stages = ''.join(f'<li><b>{esc(a)}</b><span>{esc(b)}</span></li>' for a, b in STAGES)
    opens = ''.join(f'<tr><th>{esc(a)}</th><td>{esc(b)}</td></tr>' for a, b in OPEN)
    hero_d, hero_m = img('desktop', '01-hero', 1300), img('mobile', '02-idea', 320)

    page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>TEO investor landing page: product brief (V1 final)</title>
<style>
:root{{--o:#FF6F00;--o6:#C25400;--ink:#1a1a1a;--g6:#6B6B6B;--g1:#F4F4F6;--line:#E6E6EA;--sans:Geist,Inter,system-ui,-apple-system,"Segoe UI",sans-serif;--mono:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace}}
*{{box-sizing:border-box}}body{{margin:0;font:400 16px/1.55 var(--sans);color:var(--ink);background:#fff;-webkit-font-smoothing:antialiased}}
img{{display:block;max-width:100%}}
.w{{max-width:1180px;margin:0 auto;padding:0 28px}}
.k{{font:500 11px/1.2 var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--o6)}}
header{{background:linear-gradient(180deg,#EDEDF0,#fff);padding:28px 0 0;overflow:hidden}}
.logo{{display:flex;align-items:center;gap:9px;font:400 18px/1 var(--sans);letter-spacing:-.02em}}
.logo i{{position:relative;width:20px;height:20px;background:var(--o)}}.logo i::after{{content:"";position:absolute;left:51%;top:51%;width:37.5%;height:37.5%;background:#fff}}
.logo em{{font-style:normal;color:var(--g6)}}
.top{{display:flex;justify-content:space-between;align-items:center}}
.tag{{font:500 11px/1 var(--mono);letter-spacing:.12em;text-transform:uppercase;padding:8px 12px;border-radius:999px;background:var(--o);color:#141414}}
h1{{font:300 clamp(40px,6vw,76px)/1 var(--sans);letter-spacing:-.05em;margin:56px 0 18px;max-width:14ch}}h1 b{{font-weight:400}}
.lead{{font-size:19px;color:#444;max-width:60ch;margin:0}}
.facts{{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:36px 0 44px}}
.facts div{{background:#fff;border-radius:16px;padding:16px 18px;box-shadow:0 1px 0 var(--line),0 14px 30px -24px rgba(0,0,0,.35)}}
.facts b{{display:block;font:400 22px/1.15 var(--sans);letter-spacing:-.02em;margin-top:6px}}
.shot{{display:grid;grid-template-columns:1fr 230px;gap:18px;align-items:end}}
.shot img{{border-radius:18px 18px 0 0;box-shadow:0 30px 60px -30px rgba(0,0,0,.45)}}
section{{padding:80px 0;border-top:1px solid var(--line)}}
h2{{font:400 clamp(30px,3.6vw,46px)/1.05 var(--sans);letter-spacing:-.04em;margin:12px 0 18px}}
.two{{display:grid;grid-template-columns:1fr 1fr;gap:40px}}
ul.st{{list-style:none;margin:0;padding:0;counter-reset:s}}
ul.st li{{display:grid;grid-template-columns:28px 150px 1fr;gap:12px;padding:12px 0;border-bottom:1px solid var(--line);counter-increment:s}}
ul.st li::before{{content:counter(s,decimal-leading-zero);font:500 12px/1.6 var(--mono);color:var(--g6)}}
ul.st b{{font-weight:500}}ul.st span{{color:#555}}
.sec{{display:grid;grid-template-columns:280px 1fr 190px;gap:28px;align-items:start;padding:44px 0;border-bottom:1px solid var(--line)}}
.sec h3{{font:400 24px/1.15 var(--sans);letter-spacing:-.025em;margin:10px 0 10px}}.sec p{{margin:0;color:#4a4a4a;font-size:15px}}
.sec figure{{margin:0}}.sec img{{border-radius:12px;box-shadow:0 0 0 1px var(--line),0 20px 40px -28px rgba(0,0,0,.45)}}
.sec .m img{{border-radius:20px}}
table{{width:100%;border-collapse:collapse}}th,td{{text-align:left;vertical-align:top;padding:14px 0;border-bottom:1px solid var(--line)}}
th{{width:210px;font-weight:500}}td{{color:#4a4a4a}}
.dec{{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}}
.dec div{{background:var(--g1);border-radius:16px;padding:20px}}.dec b{{display:block;font-weight:500;margin-bottom:6px}}.dec p{{margin:0;color:#4a4a4a;font-size:15px}}
footer{{padding:40px 0 60px;color:var(--g6);font-size:13px;border-top:1px solid var(--line)}}
code{{font:400 13px var(--mono);background:var(--g1);padding:2px 6px;border-radius:6px}}
@media (max-width:860px){{.facts{{grid-template-columns:1fr 1fr}}.shot{{grid-template-columns:1fr}}.shot .sm{{display:none}}.two,.dec{{grid-template-columns:1fr}}
 .sec{{grid-template-columns:1fr}}.sec .d{{display:none}}.sec .m{{max-width:260px}}ul.st li{{grid-template-columns:28px 1fr}}ul.st span{{grid-column:2}}th{{width:130px}}}}
@media print{{section{{break-inside:avoid}}.sec{{break-inside:avoid}}}}
</style>
</head>
<body>
<header>
  <div class="w">
    <div class="top"><span class="logo"><i></i>TheBlock.<em>&nbsp;Capital</em></span><span class="tag">V1 · Final</span></div>
    <span class="k" style="display:block;margin-top:52px">Product brief · TEO investor landing page</span>
    <h1>Your seat on the <b>cap table.</b></h1>
    <p class="lead">A single landing page that takes investors invited through GTX from their invitation to one action: entering their referral code to unlock Tokenised Equity Offerings (TEOs) on TheBlock. Street.</p>
    <div class="facts">
      <div><span class="k">Audience</span><b>Investors invited via GTX</b></div>
      <div><span class="k">One goal</span><b>Enter the referral code</b></div>
      <div><span class="k">Length</span><b>11 sections · ~13 screens</b></div>
      <div><span class="k">Status</span><b>Design approved</b></div>
    </div>
    <div class="shot"><img src="{hero_d}" alt="The page on desktop"><img class="sm" src="{hero_m}" alt="The globe on a phone"></div>
  </div>
</header>

<section><div class="w two">
  <div><span class="k">What it is</span><h2>Invest, not travel.</h2>
    <p>The story comes from the TheBlock. Capital Instagram carousel ("Local → Global"). It is told from the investor's side, in investing language throughout. The airline theme survives only as quiet motion: a plane on the progress bar and on the investor pass.</p>
    <p>Every call to action leads to the same code gate, either at the end of the page or in a pop-up that becomes a bottom sheet on phones.</p></div>
  <div><span class="k">How we got here</span><h2>From storyboard to final.</h2><ul class="st">{stages}</ul></div>
</div></section>

<section><div class="w"><span class="k">The page, section by section</span><h2>What the investor sees.</h2>
  <p style="color:#555;max-width:70ch;margin:0">Desktop at 1440×900 and iPhone 13. Items marked <i>placeholder</i> need real content before launch.</p>
  {''.join(sec_html)}
</div></section>

<section><div class="w"><span class="k">Experience decisions</span><h2>Why it works this way.</h2>
  <div class="dec">
    <div><b>One action</b><p>Every button opens the same referral-code gate, so the page never splits attention.</p></div>
    <div><b>Investor voice</b><p>All copy is about ownership, vetting, custody and access. Nothing on the page reads like an airline agency.</p></div>
    <div><b>Smooth by design</b><p>Eased scrolling, with scroll effects that move in step with the page. Costly visual effects were removed; slow frames fell by about 80% in testing.</p></div>
    <div><b>Phone first-class</b><p>A spinnable globe instead of a squeezed map, a swipeable journey and a bottom-sheet gate.</p></div>
    <div><b>Trust before the ask</b><p>Vetting, protection and key facts come before the code form.</p></div>
    <div><b>Approve, then build</b><p>New content taken from Instagram was mocked up and approved before it was built.</p></div>
  </div>
</div></section>

<section><div class="w"><span class="k">Needed before launch</span><h2>Open decisions and content.</h2>
  <table>{opens}</table>
</div></section>

<footer><div class="w">Source and full history: GitHub <code>Hassanrhn/TEO-Website-GITX</code>, branch <code>claude/teo-v1-v2-build</code>. Developer handoff: <code>docs/handoff/README.md</code>. Project journey: <code>docs/journey/README.md</code>. Interactive preview: <code>preview/teo-v1-preview.html</code>.</div></footer>
</body>
</html>
'''
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(page, encoding='utf-8')
    print(OUT.relative_to(ROOT), f'{OUT.stat().st_size / 1e6:.2f} MB')


if __name__ == '__main__':
    build()
