# TEO Website: GTX investor landing

This is the investor landing page for **TheBlock.FZCO / TheBlock. Capital**. It uses an airline theme to take investors invited through GTX from their invitation to the boarding gate. The gate is the referral-code form for Tokenised Equity Offerings (TEOs).

There are two scenarios built from the same parts:

| | Scenario | Length (1440×900) | Notes |
|---|---|---|---|
| [`v1/`](v1/) | **The full journey** | 12 sections, about 14 screens | 3 pinned scroll scenes (idea, ticket, itinerary) |
| [`v2/`](v2/) | **Four scrolls** | 4 screens; about 6 on a phone | Nothing is pinned. Motion plays on enter and between screens, and detail opens in drawers. |

[`index.html`](index.html) is a page that lets you choose between the two.

## Run it

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080. The pages load ES modules and JSON, so they must be served over HTTP rather than opened with `file://`.

## Look and feel

- **Type, motion and components** follow [TheOrangeCard-Business](https://github.com/Hassanrhn/TheOrangeCard-Business):
  - Type: Geist 300 for headlines, JetBrains Mono for labels.
  - Brand orange `#FF6F00`, used as the accent.
  - Blur-rise reveals and a 10-column curtain preloader.
  - A pill nav at the bottom of the screen, 28 px rounded sheets, and a pop-up that becomes a bottom sheet on phones.
- **Premium art direction** comes from the reference ZIP:
  - A soft cloud-grey sky, with matte-black jets whose orange engine glow matches the brand orange.
  - Oversized crops that bleed off the edges, and pale "ghost" type behind the imagery.
  - Clouds, a window-light texture, a hanging sign and analog world clocks.
  - A night city, a runway at dusk, a night Earth, and a gold shield and gold coins.
- **3D:**
  - The hero jet is a set of layered, pre-rendered jet images (as on the reference site), zoomed and parallaxed with the scroll.
  - V2's gate has a real-time WebGL globe with routes out of Dubai (Three.js).
  - The boarding passes are done in CSS 3D.
  - `src/scenes.js` also contains a procedural Three.js airliner (`mountJet`). It isn't used at the moment and is kept as an option.

## The gate (referral-code form)

The gate is one component, mounted inline and inside the **Board now** pop-up. Every CTA opens it:
- `#board` in the URL opens the pop-up when the page loads.
- `?code=XXXX` in the GTX link pre-fills the code.

How the gate behaves is set by `window.TEO_GATE`, defined before `shared/js/core.js` loads:

```html
<script>window.TEO_GATE = { mode: 'redirect', teoUrl: 'https://the-block.com/teo/' }</script>
```

| mode | What happens |
|---|---|
| `demo` (default) | Any code of 4–32 letters, digits or dashes is accepted locally. Use this mode for review. |
| `redirect` | After the scan animation, the visitor is sent to `teoUrl?code=CODE`. |
| `wordpress` | The code is posted to the existing `topup_unlock_ajax` endpoint, as on the-block.com/teo. This only works when the page is served from the-block.com with a fresh `nonce`. |

After a valid code, the pass is stamped **BOARDED**, a jet takes off across the screen, and **Continue to your offering** links to `teoUrl?code=CODE`.

## Files

```
index.html            scenario chooser
v1/                   full journey (index.html, v1.css, v1.js)
v2/                   four scrolls (index.html, v2.css, v2.js)
shared/css/base.css   design tokens and shared components (gate, pop-up, drawers, nav, sky hero, clocks…)
shared/js/core.js     shared runtime (preloader, reveals, split-flap, cursor, gate, pop-up, drawers, nav)
shared/js/content.js  departures rows, partner marks, the four stops ← edit content here
shared/js/scenes.js   built 3D bundle (do not edit; built from src/scenes.js)
shared/data/          land dots for the globe (built by tools/make-globe-dots.mjs)
shared/img/           images from the reference ZIP, converted to WebP
docs/plan/            narrative outline and storyboards (V1 and V2)
```

To rebuild the 3D bundle after editing `src/scenes.js`:

```bash
npm install
```

```bash
npm run build
```

## Placeholders to replace before launch

- **Partner logos:** generic role marks for now. Replace them in `shared/js/content.js` once you have the files and permission to show them.
- **Key figures:** 40+ countries and a $1,000 minimum ticket are placeholders. The page marks them as such.
- **Departures rows:** illustrative, with company names masked.
- **Risk and legal wording:** needs compliance sign-off.
- **Gate:** switch from `demo` to `redirect` or `wordpress`.

## Image licence

The jet, cloud, texture, runway, city, Earth, shield and coin images come from the reference ZIP. They are the template's assets, from Let'sFly and the investor Framer templates. Before going live, confirm that the template licence covers using them on this site, or replace them with licensed or commissioned renders. The file names in `shared/img/` describe each image, so swapping one is a one-file change.
