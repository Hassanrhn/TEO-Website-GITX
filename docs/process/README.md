# Development process

This folder is the working record behind the build: the references the pages were measured against, the scripts used to sketch and test them, and the screenshots each round of checks produced. Nothing here is loaded by the site.

## Timeline

| # | Step | Output |
|---|---|---|
| 1 | **Brief.** Investor landing page for TheBlock. Capital, for investors invited through GTX, ending at the TEO referral-code form. Airline-ticket story from the Instagram posts; style, fonts, palette and motion from TheOrangeCard-Business (not its card concept); motion references canute.framer.website and letsfly.framer.website. | — |
| 2 | **Study the references.** Read the TheOrangeCard-Business source for tokens, easings, preloader, nav, reveals and pop-up. Captured the Framer references and the existing the-block.com/teo form to see how the code check works. | [`reference-captures/`](reference-captures/), [`reference-pages/`](reference-pages/) |
| 3 | **Outline and pencil storyboards (V1).** Twelve scenes from invitation to gate, with motion and CTA per scene. | [`../plan/narrative-outline.md`](../plan/narrative-outline.md), [`../plan/sketches/v1/`](../plan/sketches/v1/) |
| 4 | **Storyboard V2.** Same story in at most four scrolls, with a commercial-partners section. | [`../plan/v2-4-scroll-outline.md`](../plan/v2-4-scroll-outline.md), [`../plan/sketches/v2/`](../plan/sketches/v2/) |
| 5 | **Build both scenarios** on one shared system: `shared/css/base.css`, `shared/js/core.js` (preloader, reveals, split-flap, cursor, gate, pop-up, drawers, nav), `shared/js/content.js`. V1 uses three pinned scroll scenes; V2 uses none. | `v1/`, `v2/`, `shared/` |
| 6 | **3D.** Three.js bundled with esbuild: a dotted-land globe with routes from Dubai for the V2 gate (land dots generated from world-atlas by `tools/make-globe-dots.mjs`), and a procedural airliner that was later replaced by the ZIP imagery. Boarding passes are CSS 3D. | `src/scenes.js`, `shared/js/scenes.js`, `shared/data/land-dots.json` |
| 7 | **Premium pass from the ZIP.** The inspiration ZIP ([`../inputs/Inspration.zip`](../inputs/Inspration.zip)) holds three saved Framer pages. Their jet, cloud, texture, runway, city, Earth, shield and coin images were converted to WebP in `shared/img/`. The palette moved to a cloud-grey sky with night sections and a little gold; the hero became the oversized jet bleeding off the bottom edge with a glowing engine, zooming into the engine as you scroll. Added ghost type, analog world clocks, a hanging Arrivals sign and a take-off fly-over after a valid code. | `shared/img/`, all CSS |
| 8 | **QA rounds** at 1440×900 and iPhone 13 with Playwright. Each round fixed overlaps (hero tail over the headline, jets over headings, pass overflow on phones, dial overlap on phones), missing night-section colours, and the globe's atmosphere ring. Both pages finish with no console errors. | [`qa-screenshots/`](qa-screenshots/) |
| 9a | **Review round 2 (V1 chosen as final).** Removed hero flight details, FAQ, itinerary and risk box; rewrote copy around investing; full-page hero with fade; services replace partners; live offering countdown; pop-up without panel or sideways scroll; phone bottom sheet; event photo in the access section; footer sign flush. | `v1/`, [`qa-screenshots/round-3/`](qa-screenshots/round-3/) |
| 9b | **Review round 3.** Eased wheel scrolling and a blurred hand-off from hero to "The idea"; interactive dotted world map (click a country: arrow + name; routes from Dubai draw on scroll) built in `src/worldmap.js`; services as text only; Equity jet replaced by a growth line that fills the word; pop-up blur that no longer drops in Safari; the real TheBlock mark. Instagram content check: the four-step journey and "Raise faster. Reach further." are missing, so a proposal was mocked up for review before building. | [`review/`](review/) |
| 9c | **Review round 4.** Light glass hub label on the map; no backdrop behind the logo on the pass; the Equity word became a small badge riding a full-width growth chart behind the facts; shield aligned to the content edge; brighter whites and oranges in the access section; shorter hero on phones so "The idea" follows straight on; phone map as a square tile that pans from Dubai across to Asia-Pacific; "tap any country" hint removed; plane on the pass route flies left to right on a loop; the four-step journey and the founders box built from the approved proposal, without the rail, separator line or footnote, and with cleaner cards. | `v1/`, `src/worldmap.js`, [`qa-screenshots/round-4/`](qa-screenshots/round-4/) |
| 9d | **Review round 5.** Softer eased wheel scrolling, and the scroll-linked scenes (map routes, equity chart, photo parallax) now glide to their targets instead of following the scrollbar frame by frame; "Enter your code." in pure white (the word-reveal spans were inheriting a grey); black headings one weight heavier while grey ones stay light; journey status badges solid orange with black text and no dot; journey step numbers grey; chart grid lines removed; phone chart sits above the heading. | `v1/`, `shared/`, [`qa-screenshots/round-5/`](qa-screenshots/round-5/) |
| 9e | **Review round 6.** Phones get a dotted light globe (`src/globe2d.js`, canvas 2D) that turns from Europe and the Americas to Asia-Pacific as routes draw, spins on drag and names a tapped country; the desktop map is cropped to the land so it sits centred; new percentage loader (dark sheet, logo, count-up tied to real loading); service badges carry line icons; offering countdown moved below the table; journey rail aligned to the page grid and scrollable sideways (trackpad, mouse drag, touch); phone chart sits behind the heading. Smoothness: scroll-linked scenes now update in the same frame as the eased scroll, and the costly per-frame filters (jet and pass drop-shadows, heading blur) were removed. Slow frames over a full scroll fell from about 80 to 16 in the profiler (`qa-tools/perf.js`). | `v1/`, `src/`, `shared/`, [`qa-screenshots/round-6/`](qa-screenshots/round-6/) |
| 9f | **Review round 7.** Service badges show only a line icon in the text colour; "Scroll to explore" centred without the drip line; globe lights now glide continuously along each route at an even, eased pace (before, they stepped point to point and looked stuck); globe colours toned down (lighter rim, thinner routes, softer rings, hub glow and label); the globe body and dots are cached and redrawn only when the view turns. | `v1/`, `src/globe2d.js`, [`qa-screenshots/round-7/`](qa-screenshots/round-7/) |
| 9g | **Approved and handed over.** V1 accepted as final and tagged `v1-final`. Added the project journey ([`../journey/`](../journey/README.md)), the front-end handoff with final screens ([`../handoff/`](../handoff/README.md)) and a self-contained product brief for the PM ([`../pm/`](../pm/teo-v1-product-brief.html), built by `tools/build-pm-brief.py`). | `docs/` |
| 9 | **Single-file previews.** `tools/build-preview.mjs` inlines CSS, JS, images and globe data into one HTML file per scenario so they open without a server. | `preview/` |

## Measured length

| | Desktop 1440×900 | iPhone 13 |
|---|---|---|
| V1 full journey | 15.4 screens | 18.1 screens |
| V2 four scrolls | 4.5 screens | 6.1 screens |

## Notable decisions

- **V2 stays at four screens** by playing motion on enter (time-based) instead of pinning, and by putting detail (full board, safety briefing, all FAQs) in drawers.
- **The gate cannot call the live WordPress check from another domain,** because the-block.com's `topup_unlock_ajax` needs a page nonce. Hence the three `TEO_GATE` modes (`demo`, `redirect`, `wordpress`) described in the main README.
- **The hero jet is imagery, not real-time 3D,** to match the luxury look of the ZIP. The procedural Three.js airliner stays in `src/scenes.js` as an option.
- **Follow-the-path motion** is positioned in JS (`along()` in `v1/v1.js`) because CSS `offset-path` drifted when the dial scaled.

## Folder map

```
inputs/Inspration.zip        the inspiration ZIP exactly as supplied (saved Framer pages)
process/reference-captures/  scroll captures of the reference pages (flight, inv1, inv2, fw, iw) and contact sheets
process/reference-pages/     saved copy of the-block.com/teo, used to read how the code form posts
process/sketch-tools/        the hand-drawn storyboard renderer (rough.js) and its layout checks
process/qa-tools/            Playwright scripts used for screenshots and checks
process/qa-screenshots/      served/: every QA round on the real pages · preview/: the single-file previews
```

Screenshots were converted from PNG to WebP (quality 78, max 2000 px wide) to keep the repository small. The scripts in `qa-tools/` and `sketch-tools/` contain the temporary paths they were run from; change those paths to run them again.
