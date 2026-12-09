# Flight TBC 001 — investor landing page · narrative outline

**Status:** draft for review, not yet built
**Audience:** investors who arrive from GTX with a referral code and want to invest in Tokenised Equity Offerings (TEOs)
**Goal:** one action, which is to pass the boarding gate (the referral-code form), plus a short check-in
**Look and motion:** TheOrangeCard-Business system (Geist 300 headlines, JetBrains Mono labels, ink, white and `#FF6F00`, starfield hero with an orange horizon glow, scroll-linked blur reveals, pill nav, 28 px rounded sheets)
**Story device:** airline travel, carried over from the TheBlock. Capital Instagram carousel ("Local → Global", Flight TBC 001, step pills, statuses)

Sketches: [`sketches/v1/`](sketches/v1/)

> **Superseded:** the page structure is now the 4-scroll V2. See [`v2-4-scroll-outline.md`](v2-4-scroll-outline.md).

---

## The story in one line

> You've been invited. Your seat is reserved. Here's the route, the destinations and the safety briefing. Now board.

The Instagram carousel tells a **company's** journey (raise → issue → launch → live). This page flips it to the **investor's** seat: the same flight and stops, told from the passenger's side.

## Sections, in scroll order

| # | Scene | What the visitor sees | Motion (from TOC / references) | CTA to form |
|---|---|---|---|---|
| 00 | **Gate opening** (preloader) | Split-flap tiles flip `DXB → GLOBAL` | TOC curtain: 10 columns lift, 800 ms, staggered | — |
| 01 | **Invitation** (hero, dark) | Badge "Invited via GTX · Flight TBC 001". H1 **"Your seat is reserved."** Sub: invest in tokenised equity of vetted companies launching on TheBlock. Street. Bottom mono strip: Departing Dubai · Destination Global · Status Boarding · live DXB time | Starfield + horizon glow, pointer parallax | **Board now** (primary) · See the route ↓ |
| 02 | **The idea** (pinned pitch lines) | A: "Private companies / used to stay private." B: "Now they board / for the world." Local ✈ Global dotted line draws | TOC pitch lines rise out of blur, scroll-linked and reversible | — |
| 03 | **The ticket** (signature morph) | A boarding pass builds itself: "Now boarding · Your stake." FROM GTX → TO TheBlock. Street · PASSENGER You · CLASS Early access · SEAT Reserved · STATUS Invited | Like TOC's dashboard→phone morph: fields type in per scroll, perforation tears, the pass shrinks into the nav's **Board now** button | Pass becomes the nav CTA |
| 04 | **Itinerary** (pinned, light sheet) | "Four stops from invite to ownership." 01 **Check-in**: get verified (KYC) · 02 **Security**: every company cleared (legal, regulatory, tech vetting) · 03 **Gate**: meet the founders at the launch on TheBlock. Street · 04 **Take-off**: own real equity, recorded onchain. Status pills Open / Cleared / Gate open / Departed (from the posts) | Plane flies a dial arc and stop labels cross-fade (TOC "How it works") | After stop 04: **Take off →** |
| 05 | **Departures board** (dark) | Upcoming TEOs as "flights": date · company (masked ▓▓▓) · sector · gate · status (Boarding / Final call / Scheduled) | Split-flap rows flip in; Let'sFly "Departures" styling | **Unlock the full board →** |
| 06 | **Why fly with TheBlock.** (key facts) | Four tiles, one ink and one orange: Real equity · Investors from N countries · Licensed partners · Minimum ticket | TOC key-facts tiles; numbers count up | — |
| 07 | **Safety briefing** (trust) | Giant word, like TOC "Security". 01 KYC & AML · 02 issuers vetted before listing · 03 ownership recorded onchain · 04 licensed custody. A visible risk statement | Paragraph greys in word by word on scroll | — |
| 08 | **Before you board** (FAQ) | "In case you missed anything." (Let'sFly) What is a TEO? · Why did GTX send me here? · Who can invest? · Minimum ticket? · Where are my shares held? · Can I sell later? | TOC accordion, one open at a time | Last answer links to the form |
| 09 | **The gate** (THE FORM, inline, dark) | "Final call." Boarding pass identical to the-block.com/teo: GATE · ACCESS, "Boarding pass required.", referral code, Continue → | Horizon glow returns, so the page "lands" | The form itself |
| 10 | **Arrivals** (footer) | Hanging "Departures" sign (Let'sFly) with TheBlock orange-square mark · world clocks DXB / VIE / LON / SIN / NYC (Canute) · TheBlock.FZCO legal, address, socials, full risk disclosure | Clocks tick | — |

## The form (one component, two ways in)

- **Inline** at section 09, and as a **pop-up sheet** from every other CTA (desktop: scrim plus a pass that rises 24 px and scales .97 → 1. Phone: bottom sheet that closes with a downward drag)
- **Step 1, Code** (same as the-block.com/teo): referral code (≤ 32 chars, caps), Continue →. A wrong code makes the pass shake, with "That code isn't on the manifest." Status: *Locked*
- **Step 2, Passenger details** *(proposed, needs your OK)*: full name · email · country of residence · investing as (individual / company) · ticket size chips · consent. The pass flips over. Status: *Checked in*
- **Step 3, Boarded:** the barcode laser-scans, status *Boarded*, a stamp lands, the stub tears off and a plane takes off over the horizon. "What happens next", Add to calendar, WhatsApp us
- **Shortcuts:** `?code=XXXX` in the GTX link pre-fills the code. `#board` opens the sheet on load

## Always-on controls

- Top: flight-progress bar `DXB ✈ ── GLOBAL` showing scroll position
- Bottom pill nav (appears after the hero): Route · Itinerary · Departures · FAQ + orange **Board now ✈**
- Cursor: a small orange plane that turns toward its direction of travel (adapts TOC's rotating cursor)
- `prefers-reduced-motion`: everything jumps to its end state

## Six ways into the form

01 hero · 03 ticket→nav · 04 after Take-off · 05 Unlock the board · bottom nav (always) · 09 the gate

## Open questions (needed before build)

1. **Form scope:** referral code only (exactly like /teo), or code plus the step-2 passenger details?
2. **After a valid code:** what does it unlock, and where do submissions go (existing WordPress/Gravity Forms endpoint `topup_unlock`, a CRM, an email)? Is there an API to validate codes?
3. **GTX:** can we name GTX on the page and describe it? Does the GTX link carry the code?
4. **Real figures:** key-fact numbers and the departures-board rows (real, masked, or placeholder)?
5. **Brand overrides:** the posts use Plus Jakarta Sans and a slightly warmer orange. This plan follows the TOC repo (Geist, `#FF6F00`) as briefed. Confirm.
6. **Compliance:** who signs off investor-facing claims and the risk wording?
