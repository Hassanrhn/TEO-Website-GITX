# Storyboard V2 — the 4-scroll version

**Status:** draft for review · supersedes the V1 flow in [`narrative-outline.md`](narrative-outline.md)
**Exports:** [`sketches/v2/storyboard-v2-overview.png`](sketches/v2/storyboard-v2-overview.png) (whole page on one sheet) · [`sketches/v2/storyboard-v2-4-scroll.png`](sketches/v2/storyboard-v2-4-scroll.png) (the 4-scroll version in detail)

## Length

| Version | Sections | Scroll length (1440×900) | Pinned scenes |
|---|---|---|---|
| V1 | 11 | ≈ 16 screens | 3 |
| V2 full story (with partners added) | 12 | ≈ 13 screens | 3 |
| **V2 short (recommended)** | **4** | **4.0 screens** (phone ≈ 5) | **0** |

## The 4 screens

| # | Screen | Merges | Animations | 3D |
|---|---|---|---|---|
| S1 | **Invitation** (dark) | hero + pitch | Curtain + split-flap on load · 3D jet glides in, engine glow · headline word swap · on scroll the jet climbs out and the light sheet slides over | 3D airliner |
| S2 | **The route** (light) | ticket + itinerary | 3D boarding pass turns through Check-in → Security → Gate → Take-off (auto 3.5 s per stop, tap, ←/→) · plane moves along the step rail · pass flies into the nav "Board now" | 3D boarding pass (CSS 3D) |
| S3 | **Departures & trust** (dark + white band) | departures + **partners (new)** + key facts + safety | Split-flap rows · numbers count up · safety chips pop · **commercial-partner logos in two rows drifting opposite ways, grey → colour on hover** · full safety briefing in a drawer | — |
| S4 | **The gate + arrivals** (dark) | FAQ + form + footer | 3D globe rises with arcs from Dubai · boarding-pass form (code pre-filled) · 3 FAQs + drawer · on submit: scan, BOARDED stamp, stub tears, jet takes off · 58 px footer strip | 3D globe + returning jet |

## How it stays at 4 scrolls without losing the motion

1. Nothing is pinned. Scroll-linked motion only happens in the natural hand-off between screens.
2. Long scroll scenes become short timelines that play on enter (1–4 s), plus auto-advance or tap.
3. Detail moves into drawers (full FAQ, safety briefing, full departures board) at zero scroll cost.
4. Every screen has a way into the form, and the bottom-nav "Board now" is always visible.
5. Optional: pin S2 for +0.5 screen if you want the stops scrubbed by scroll (4.5 total).

## 3D

- **Airliner:** real-time glTF model (Three.js), Draco-compressed ≤ 1.5 MB, matte white with an orange tail tip and engine glow. Needs a licensed or commissioned model. The Let'sFly reference uses pre-rendered PNGs, not a live model.
- **Globe:** same WebGL canvas, night-lights texture, arcs from Dubai to partner cities.
- **Boarding pass:** CSS 3D, so the text stays sharp and accessible.
- **Performance:** one shared canvas · lazy-load after first paint with a poster image · static renders on low-end devices, Save-Data or reduced motion · rendering paused when off-screen.

## Needed from you

Partner logo files and permission to show them · real or masked departures rows · key-fact figures · the 3D model direction (license a stock model or commission one).
