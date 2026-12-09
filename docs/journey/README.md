# The project journey: from storyboard to final V1

This is the story of how the TEO investor landing page for **TheBlock. Capital** came together. It runs from the first brief and pencil storyboards to the approved final version, called V1. For each stage it gives what we set out to do, what changed and why, and where the evidence sits in the repository.

- **Final version:** [`v1/`](../../v1/). It is also available as one file you can open without a server: [`preview/teo-v1-preview.html`](../../preview/teo-v1-preview.html).
- **Approved in:** review round 7, with the note "Please keep this version; everything in it is correct."
- **Approved code:** commit `43edcf8` on branch `claude/teo-v1-v2-build`. These documents were added in the commit after it.
- **Detailed step log:** [`docs/process/README.md`](../process/README.md).
- **Developer handoff:** [`docs/handoff/README.md`](../handoff/README.md).
- **Product manager brief (HTML):** [`docs/pm/teo-v1-product-brief.html`](../pm/teo-v1-product-brief.html).

---

## At a glance

| Stage | What happened | Main outcome |
|---|---|---|
| 1. Brief | Investor landing page for people invited through GTX. It ends at the TEO referral-code gate. | One goal: get the invited investor to enter their code. |
| 2. Research | Studied TheOrangeCard-Business, two Framer motion references and the live the-block.com/teo form. | A design system to reuse, and the constraints of the real gate. |
| 3. Storyboard V1 | Twelve hand-drawn scenes from invitation to gate. | The full story, told from the investor's seat. |
| 4. Storyboard V2 | The same story cut to four scrolls. | A second, shorter scenario to compare. |
| 5. Build | V1 and V2 built on one shared system, with 3D and single-file previews. | Two working pages. |
| 6. Premium pass | Imagery and art direction from the inspiration ZIP. | Cloud-grey sky, matte jets, night sections. |
| 7. V1 chosen | The investor-only voice replaced the airline wording; FAQ and itinerary removed. | V1 becomes the only track. |
| 8. Review rounds 3–7 | Map, globe, journey cards, smooth scrolling, colour and type refinements. | The approved final V1. |
| 9. Handover | This journey, the developer handoff and the PM brief. | The project is ready to hand over. |

---

## 1. The brief

The task was a landing page for **TheBlock.FZCO / TheBlock. Capital**, aimed at investors invited through **GTX**. It had to:

- explain what a **TEO (Tokenised Equity Offering)** is and why it matters;
- build trust (vetting, custody, onchain records);
- end at **one action**: entering the referral code from the GTX invitation (the "gate").

The inputs were:

- the **Instagram carousel**, with its "Local → Global" airline story and four steps;
- the **TheOrangeCard-Business** site, for type, palette, motion and components (but not its card concept);
- two Framer sites as motion references (canute and letsfly);
- an **inspiration ZIP** of saved Framer pages, which arrived later. It is kept as supplied at [`docs/inputs/Inspration.zip`](../inputs/Inspration.zip).

## 2. Research

- **We read TheOrangeCard-Business** for its design system and took over:
  - Geist 300 headlines and JetBrains Mono labels;
  - ink, white and the brand orange `#FF6F00`;
  - the curtain preloader, blur-rise reveals, the bottom pill nav, 28 px rounded sheets, and a pop-up that becomes a bottom sheet on phones.
- **We captured the reference pages** to study their pacing. See [`process/reference-captures/`](../process/reference-captures/).
- **We saved the live the-block.com/teo page** to see how the code check works. See [`process/reference-pages/`](../process/reference-pages/).
  - Finding: the WordPress endpoint needs a nonce from the page itself, so it can't be called from another domain.
  - Result: the gate supports three modes: `demo`, `redirect` and `wordpress`. The handoff explains them.

## 3. Storyboard V1: the full journey

[`docs/plan/narrative-outline.md`](../plan/narrative-outline.md) · sketches in [`docs/plan/sketches/v1/`](../plan/sketches/v1/)

- **Twelve scenes from invitation to gate,** each with its own motion and call to action:
  - preloader, invitation, the idea, the ticket, itinerary, departures board, partners;
  - key facts, safety, the gate, arrivals and footer.
- **Story device:** the carousel's airline theme, flipped from the company's journey to the **investor's seat**.

![Storyboard V1, the journey](../plan/sketches/v1/storyboard-1-journey.png)

## 4. Storyboard V2: four scrolls

[`docs/plan/v2-4-scroll-outline.md`](../plan/v2-4-scroll-outline.md) · sketches in [`docs/plan/sketches/v2/`](../plan/sketches/v2/)

- **The same story in at most four screens** with no pinned scenes. Motion plays as each screen enters, and detail opens in drawers.
- **A commercial-partners strip was added.**

![Storyboard V2, overview](../plan/sketches/v2/storyboard-v2-overview.png)

## 5. Building both scenarios

- **One shared system:**
  - `shared/css/base.css` holds the tokens and components;
  - `shared/js/core.js` runs the preloader, reveals, split-flap, cursor, gate, pop-up, drawers and nav;
  - `shared/js/content.js` holds the content.
- **V1** used pinned scroll scenes. **V2** used none.
- **3D, bundled with esbuild:**
  - a dotted Three.js globe with routes out of Dubai, for V2;
  - a procedural airliner, later replaced by imagery;
  - CSS 3D boarding passes.
- **Single-file previews:** `tools/build-preview.mjs` inlines everything into one HTML file per scenario, so a reviewer can open it without a server.
- **Checks:** each build was tested at 1440×900 and on an iPhone 13 with Playwright. Screenshots are in [`process/qa-screenshots/`](../process/qa-screenshots/).

## 6. Premium pass from the inspiration ZIP

- **Assets:** the jet, cloud, texture, runway, city, Earth, shield and coin images were converted to WebP in `shared/img/`.
- **New look:**
  - a cloud-grey sky with night sections;
  - an oversized matte jet with a glowing engine that zooms in as you scroll;
  - ghost type behind the imagery;
  - analog world clocks and a hanging "Arrivals" sign.

## 7. V1 chosen as final; the investor voice (review round 2)

The decision was that **V1 is the final version**. The rule from then on: **every line must be about investing**. The page must not read like an airline agency. Changes in this round:

- **Removed:**
  - the flight details in the hero (FLIGHT TBC 001, gate, boarding status, local time);
  - the FAQ, the itinerary and the risk box.
- **Rewritten:** all the copy, around ownership, vetting, custody and access.
- **Changed:**
  - the hero is now a full page with a soft fade into the next section;
  - "partners" became "Services";
  - the offerings board has a live countdown that matches the next row.
- **Fixed pop-up:** no orange bar, no sideways scroll, and a bottom sheet on phones.
- **Added:** the user's event photo behind the access section, and the footer sign now sits flush.

Screenshots are in [`process/qa-screenshots/round-3/`](../process/qa-screenshots/round-3/).

## 8. Review rounds 3–7: from good to approved

### Round 3: the map and smooth scrolling
- **Smooth scrolling:** mouse-wheel scrolling glides, and the hand-off from the hero to "The idea" is softer.
- **A new dotted world map:**
  - routes draw out of Dubai to 12 investor cities as you scroll;
  - clicking anywhere points an arrow at that country and shows its name.
- **Logo and services:** the real TheBlock logo is used throughout, and the services are text only.
- **Pop-up:** the blur behind it no longer drops in Safari.
- **Instagram check:** the content audit found the four-step journey and "Raise faster. Reach further." were missing. A proposal was mocked up for approval before building. See [`process/review/`](../process/review/).

### Round 4: the new sections
- **Journey and founders box:** the approved four-step journey (Get ready → Issue your equity → TheBlock. Street → The TEO goes live) and the founders box were built, with cleaner cards.
- **Equity:** the word became a small badge riding a full-width growth chart.
- **Polish:**
  - a light hub label on the map;
  - the shield aligned to the content edge;
  - brighter colours on the access section;
  - the plane on the pass route flies left to right.
- **Phone:** the gap after the hero was removed.

### Round 5: type and colour
- **Scrolling:** the scroll-linked effects glide to their targets.
- **Text:** "Enter your code." is pure white, and black headings are one weight heavier (grey ones stay light).
- **Journey cards:** solid orange status badges with black text, and grey step numbers.
- **Chart:** the grid lines were removed.

### Round 6: the globe and performance
- **Phones get a dotted light globe.** It turns from Europe and the Americas to Asia-Pacific as the routes draw, spins when dragged, and names a tapped country.
- **Desktop map:** cropped to the land so it sits centred.
- **New percentage loader,** in the style of the reference.
- **Layout fixes:**
  - service badges carry icons;
  - the countdown sits below the table;
  - the journey cards line up with the page grid and scroll sideways;
  - the phone chart sits behind the heading.
- **Performance:** scroll effects now update in the same frame as the page, and heavy per-frame filters were removed. In the profiler, slow frames over a full scroll fell from about 80 to 16.

### Round 7: calm and correct
- **Services and hero:** service badges show only a line icon in the text colour, and "Scroll to explore" is centred.
- **Globe lights** now glide continuously along each route. Before, they stepped from point to point and looked stuck.
- **Globe colours** were toned down.
- **Approved:** "Please keep this version; everything in it is correct."

## 9. The final page, section by section

| # | Section | What it does |
|---|---|---|
| 00 | Loader | A dark sheet with the logo and a percentage that follows real loading, then lifts away. |
| 01 | Hero: "Your seat on the cap table." | Oversized jet with a glowing engine that zooms in as you scroll. Buttons: Invest now / How it works. |
| 02 | The idea | "Private companies used to stay private. Now they open to investors worldwide." Desktop has the dotted world map and phones have the globe. Routes draw to 12 cities; tap a country for its name. |
| 03 | Your stake | A TEO explained, with a 3D investor pass whose fields type in as you scroll. |
| 04 | Journey | Four steps from local to global, plus the founders box: "Raise faster. Reach further." |
| 05 | Upcoming offerings | Live board with a countdown to the next opening (placeholder data). |
| 06 | Services | Two drifting rows of service badges with icons. |
| 07 | Why invest | Four key facts over a growth chart that draws as you scroll, with the Equity badge at its tip. |
| 08 | Protection | KYC/AML, vetted issuers, onchain records and licensed custody, with the gold shield. |
| 09 | Access: "Enter your code." | The referral-code gate over the event photo. |
| 10 | Footer | Arrivals sign, world clocks and links. |
| — | Pop-up | The same gate from any "Invest now" button; a bottom sheet on phones. After a valid code it shows "Access granted." |

Screenshots of every section, for desktop and mobile, are in [`docs/handoff/screens/`](../handoff/screens/).

## 10. Decisions worth remembering

1. **Investor voice only.** The airline theme survives as quiet motion (the plane on the progress bar and the pass route). It is no longer the wording.
2. **One action.** Every call to action opens the same gate.
3. **Imagery over real-time 3D for the hero.** It matches the luxury look and is far lighter than a WebGL jet.
4. **The phone globe is canvas 2D, not WebGL.** It is light enough for phones, and it uses the same city list as the desktop map.
5. **Smoothness is designed in.** Wheel scrolling is eased; scroll-linked values glide; and scroll effects update in the same frame as the page. Effects that are costly on every frame (moving drop-shadows, animated blur) are avoided.
6. **New content was approved before building.** Anything taken from Instagram was mocked up first and built only after approval.

## 11. What is still open

These items are listed in full in the handoff:

- real services, offerings, dates and key figures;
- the booking link for "Book your intro call", which is a mailto for now;
- the gate mode for production;
- the licence for the template imagery;
- testing on real devices in Safari and iOS.
