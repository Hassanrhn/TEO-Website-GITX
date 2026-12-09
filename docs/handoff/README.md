# Front-end handoff: TEO investor landing (V1)

This handoff is for the front-end developer taking the approved V1 page into production. It covers how the page is built, how to change it, and what is left before launch.

| | |
|---|---|
| **Approved version** | V1, tagged `v1-final` (branch `claude/teo-v1-v2-build`) |
| **Source** | [`v1/`](../../v1/), [`shared/`](../../shared/), [`src/`](../../src/) |
| **Single-file preview** | [`preview/teo-v1-preview.html`](../../preview/teo-v1-preview.html) |
| **Screens** | [`screens/desktop/`](screens/desktop/), [`screens/mobile/`](screens/mobile/) (1440×900 and iPhone 13) |
| **How we got here** | [`docs/journey/README.md`](../journey/README.md) |

> `v2/` is the four-scroll alternative that was not chosen. It shares `shared/` but is not part of this handoff. Do not ship it.

---

## 1. Stack and principles

- **No framework and no runtime dependencies:** static HTML, CSS and ES modules.
- **Two prebuilt bundles,** built by esbuild from `src/`:
  - `shared/js/worldmap.js` (d3-geo, topojson, world-atlas) is what V1 uses;
  - `shared/js/scenes.js` (Three.js) is used only by V2.
- **Fonts:** Geist (300/400/500) and JetBrains Mono (400/500), both from Google Fonts.
- **Mobile is designed first-class.** The main breakpoint is `max-width: 809.98px`; everything below it is the phone layout. A minor one at `1099.98px` only tightens the top nav.
- **Motion respects `prefers-reduced-motion`:** scenes jump to their end state and the loader is skipped.

## 2. Run, build, preview

```bash
npm install
```

```bash
npm run serve        # python3 -m http.server 8080 → http://localhost:8080/v1/
```

```bash
npm run build        # rebuilds shared/js/worldmap.js (+ scenes.js) from src/
```

```bash
npm run preview      # rebuilds preview/teo-v1-preview.html (all assets inlined)
```

The pages use ES modules, so serve them over HTTP rather than opening them with `file://`. Only the preview files work from `file://`.

**Never edit `shared/js/worldmap.js` or `shared/js/scenes.js` by hand.** Edit `src/` and run `npm run build`.

## 3. Files

```
v1/index.html          page markup: all sections in order (comments number them 00–10)
v1/v1.css              V1 layout, scenes and the phone layout (one @media block at the end)
v1/v1.js               V1 scroll scenes: map/globe progress, investor pass, equity chart, journey rail
shared/css/base.css    design tokens + shared components (nav, pill nav, progress bar, gate/pass, pop-up,
                       loader, hero, marquee, clocks)
shared/js/core.js      shared runtime: loader, reveals, split-flap, count-ups, cursor, gate, pop-up,
                       nav, eased scrolling, sky hero, analog clocks. Exposes window.TEO
shared/js/content.js   CONTENT: offerings rows (ROWS), services (SERVICES), board builder, word splitter
src/worldmap.js        desktop dotted map (Natural Earth projection, canvas dots + SVG routes)
src/globe2d.js         phone dotted globe (orthographic, canvas 2D)
src/names.js           readable country names for map tips
shared/img/            WebP imagery (jets, clouds, city, shield, coins, event photo …)
tools/build-preview.mjs  inlines a page into one HTML file
docs/process/qa-tools/   Playwright scripts used for every QA round (screens, perf, map checks)
```

## 4. Design tokens

These are defined in `:root` in `shared/css/base.css`:

| Token | Value | Use |
|---|---|---|
| `--orange` | `#FF6F00` | brand accent, buttons, routes, badges |
| `--orange-hi` / `--orange-300` / `--orange-600` / `--orange-100` | `#FF8A2B` / `#FFA766` / `#C25400` / `#FFE7D9` | hover/glow, dark-bg labels, light-bg labels, tints |
| `--ink` | `#222` | body text |
| `--grey-600` / `--grey-300` / `--grey-100` | `#6B6B6B` / `#C9C9C9` / `#F2F2F2` | secondary text, lines, fills |
| `--sans` | Geist | headlines: 300 for grey lines, 400 for black lines |
| `--mono` | JetBrains Mono | labels (11px, letter-spacing .12em, uppercase) |
| `--ease` | `cubic-bezier(.22,1,.36,1)` | all UI motion |
| `--curtain` | `cubic-bezier(.76,0,.24,1)` | loader lift |
| `--gut` | 32px (16px on phones) | page gutter; every section aligns to it |
| `--sheet` | 28px (24px on phones) | rounded top of overlapping "sheet" sections |
| `--max` | 1320px | content width |

**Type rules:**
- Black headline text is weight 400.
- Grey headline text (the `.h2 span` parts and the hero's first line) stays at 300.

## 5. Sections

| # | id | Section | Notes |
|---|---|---|---|
| 00 | — | Loader `.pl.pl-n` | Percentage follows real image loading (at least about 1.4 s), then lifts away. Shown once per session (`sessionStorage teo-pl`). |
| 01 | `#top` | Hero `.hero-sky` | Scroll drives `--p`: jet zooms and clouds lift; `.hs-fade` blends into the next section. The scroll cue is centred. |
| 02 | `#idea` | The idea | Pinned (260vh desktop, 230vh phone). Pitch line A then B; routes draw. **Desktop:** `.wmap` (`mountMap`). **Phone:** `.wglobe` (`mountGlobe`). |
| 03 | `#stake` | Your stake | Pinned on desktop. The 3D pass flattens, its fields type in and the stub tears. On phones it is static. |
| 04 | `#journey` | Journey + founders box | 4 cards in a grid; a horizontal snap rail on phones (swipe, trackpad, mouse drag). |
| 05 | `#offerings` | Upcoming offerings | Board built from `ROWS`; the countdown below the table is synced to the `.is-next` row. |
| 06 | `#services` | Services | Two marquee rows built from `SERVICES` (icon and label). |
| 07 | `#facts` | Why invest | 4 tiles; `.fa-chart` line and area draw with `--fk`; the Equity badge rides the tip (`along()`). |
| 08 | `#protection` | Protection | Ghost word "Safety", gold shield, paragraph greys in word by word. |
| 09 | `#access` | Access / gate | Inline gate (`[data-pass]`) over the event photo. |
| 10 | `#arrivals` | Footer | Arrivals sign, analog clocks (`data-tz`), links. |

Overlay pieces:

- **Bottom pill nav and "Invest now":** injected by `chrome()` in `core.js`.
- **LOCAL → GLOBAL progress bar:** injected by `chrome()` in `core.js`.
- **Pop-up `.gx`:** opened by any `[data-board]` element; a bottom sheet on phones.

## 6. Scroll and motion system

| Piece | Where | Behaviour |
|---|---|---|
| Eased wheel scrolling | `smoothScroll()` in core.js | Wheel input is eased (rate 6.5/s; one notch is capped at ±260px). Sideways wheel and shift-wheel stay native. Touch keeps native momentum. Anchor links glide with a timed curve. `window.TEO.scrollTo(y)` is available. |
| Same-frame updates | `TEO.onFrame(fn)` | Hooks run straight after the eased scroller moves the page, so sticky content and JS transforms never lag by a frame. V1's `render()`, the hero and the nav are registered. |
| Eased scene values | `ease(key, target)` in v1.js | `join` (map routes), `fk` (chart), `dp`/`gp` (parallax) glide toward their scroll targets (rate 7/s). |
| Progress helpers | `pinProgress(section)`, `passProgress(el)` | 0→1 through a pinned section, or while an element passes the viewport. |
| Reveals | `.rv` (word split, blur-rise), `.fx` (fade-up) | Run once on view; `data-delay`/`data-stagger` and `--fd` set timing. |

CSS variables written by JS:

| Variable | Set on | Meaning |
|---|---|---|
| `--p` | `#top` | hero progress (jet zoom, cloud lift, copy fade) |
| `--en` | `#idea` | desktop entrance of the idea headline |
| `--op` | `#idea` | route progress, used by the hub label glow |
| `--tp`, `--rx`, `--ry`, `--fly`, `--tear` | `#stake` / `.tk-pass` | pass scene (tilt, plane, stub tear) |
| `--dp` | `#offerings` | city photo parallax |
| `--fk` | `.fa-chartbg` | chart draw progress |
| `--gp` | `#access` | event photo parallax |
| `--l`, `--c` | map routes and chips | per-route draw and chip pop |

**Performance rules,** which cut slow frames over a full scroll from about 80 to 16:

- Never put `filter: drop-shadow()` or `filter: blur()` on something that moves every frame. Use a static shadow element instead (see `.tk-3d::before`).
- Animate only `transform` and `opacity` in scroll scenes.
- The phone globe caches its dot layer and redraws only when the view turns. Its canvas loop stops when it is off-screen.
- Profile with `docs/process/qa-tools/perf.js`. It wheels through the page and reports slow frames per section.

## 7. Map and globe

Both are mounted in `v1/v1.js` from the same `CITIES` list:

```js
// [name, short code, [lon, lat], label below?]
['London', 'LON', [-0.13, 51.5]], ['Riyadh', 'RUH', [46.7, 24.7]], ['Mumbai', 'BOM', [72.88, 19.07], 1], …
hub: [55.27, 25.2] // Dubai
```

- **Desktop, `mountMap(el, { hub, cities })` → `{ setProgress(0..1) }`:**
  - draws canvas dots, cropped to the land so the map sits centred;
  - draws SVG quadratic routes and city chips (with a `.dn` class to put the label below);
  - a click shows an arrow and the country name (`.wm-tip`).
- **Phone, `mountGlobe(el, { hub, cities, label })` → `{ setProgress(0..1) }`:**
  - an orthographic globe whose centre longitude follows progress (40° → 0° → 85°);
  - drag sideways to spin, with inertia;
  - tap a country to name it;
  - lights glide along finished routes;
  - `label` is a clone of `.orb-core` that follows the hub.

To add a city, append it to `CITIES`. Routes, chips, the "investor cities" counter and the globe all update.

## 8. Content to edit

All of the following live in `shared/js/content.js` unless another file is named:

| What | Where | Notes |
|---|---|---|
| Offerings board | `ROWS` | `h` = hours from page load until it opens (negative means already open); `closeH` = hours open; `f` = TEO code; `sector`, `round`. **Replace with real dates from your API or CMS.** |
| Services | `SERVICES` | `[label, svg-inner]`; icons are 24×24 line paths, stroke = text colour |
| Hero, pitch lines, journey cards, facts, protection, gate copy | `v1/index.html` | Plain markup. Key figures (40+, $1,000) are flagged as placeholders on the page. |
| Pass and gate copy | `passHTML()` in `shared/js/core.js` | |
| Founders CTA | `v1/index.html`, `.fd` | Currently `mailto:investors@the-block.com?subject=Intro%20call` |
| Clocks | `v1/index.html`, `data-tz` | IANA time zones |

## 9. The gate

The inline gate and the pop-up are the same component (`gate.mount(el)` in core.js). It is configured before `core.js` loads:

```html
<script>window.TEO_GATE = { mode: 'redirect', teoUrl: 'https://the-block.com/teo/' }</script>
```

| mode | Behaviour |
|---|---|
| `demo` (current) | Any 4–32 character code made of letters, digits or dashes is accepted locally. For review only. |
| `redirect` | After the scan animation, the visitor goes to `teoUrl?code=CODE`. |
| `wordpress` | Posts to `topup_unlock_ajax`, as on the-block.com/teo. This needs the page served from the-block.com with a fresh `nonce`. |

- `?code=XXXX` in the URL pre-fills the code.
- `#board` in the URL opens the pop-up on load.
- A valid code shows "Access granted." with an UNLOCKED stamp and a take-off, and links to `teoUrl?code=CODE`.

## 10. Accessibility

- The page uses landmarks and sections with real headings. The map and globe have `role="img"` with descriptive labels.
- The pop-up traps focus and closes with Esc. The close control and backdrop are buttons or `[data-close]`.
- Visible focus rings (`:focus-visible`) are present on links and buttons.
- Reduced motion turns off scroll scenes, the loader, the marquee and the globe lights.
- **To check before launch:**
  - contrast of grey headline text on the grey sky sections;
  - a screen-reader pass of the split-flap board (the `role="table"` markup is in place).

## 11. Browsers and QA

- **Tested:** Chromium at 1440×900 and iPhone 13 emulation (Playwright). No console errors, and no horizontal overflow on the page or the pop-up.
- **Not yet tested on real devices:** Safari macOS, iOS Safari and Android Chrome. Pay attention to:
  - `backdrop-filter`;
  - `svh` units;
  - the sticky pinned scenes;
  - the eased wheel scrolling with a Magic Mouse or trackpad;
  - canvas `roundRect`, which needs Safari 16+.
- **QA scripts:** see `docs/process/qa-tools/`:
  - `r2.js`: full pass with screenshots;
  - `g.js`: phone globe;
  - `mc.js`: map centring;
  - `perf.js`: frame timing;
  - `hd.js`: heading weights and colours.

## 12. Before launch (open items)

- [ ] Real **offerings** data and dates (replace `ROWS`), and decide what the countdown counts to.
- [ ] Confirm the **services** list and the **key figures** (40+ countries, $1,000 minimum ticket).
- [ ] Booking link for **"Book your intro call"** (currently a mailto).
- [ ] Switch the **gate** from `demo` to `redirect` or `wordpress`.
- [ ] **Compliance** sign-off on the investment and risk wording.
- [ ] **Image licence:** the jet, cloud, city, Earth, shield and coin images come from the template ZIP. License them or replace them (one file each in `shared/img/`).
- [ ] Self-host the fonts if needed for performance or privacy, and add Open Graph and share images.
- [ ] Analytics events on every `[data-board]` click and on gate success.
- [ ] Testing on real devices (see §11).
