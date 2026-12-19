# PROJECT_STATE — NOCLIP Esports Lounge

Last updated: Phase 2 complete.

## Completed Phases
- [x] **Phase 1: Foundation, Config, Tokens, Fonts, Router & Power-Cycle Transition**
  - Vite + vanilla ES modules, self-hosted Latin-only fonts (Unbounded, Geist, Geist Mono), design tokens, History API router, 600ms CRT power-cycle transition, sticky phone dock, sound toggle, LocalBusiness JSON-LD, `vercel.json`.
- [x] **Phase 2: 3D Controller Engine (`src/fx/controller.js` + `src/fx/controller-fallback.js`)**
  - Original low-poly architectural controller modeled from primitives/extruded chamfered body, shoulder bumpers, angled triggers, milled Chrome D-pad, four geometric face buttons (oversized Cross button for Book), dual analog sticks, and glowing internal Signal orange core.
  - Procedural PMREM studio environment map + Carbon/Chrome/Signal orange lighting (no purple/RGB).
  - Idle float + laptop cursor tracking + mobile DeviceOrientation tilt (with iOS "Enable tilt" permission prompt) + raycasted interactive stick dragging that nudges the scene.
  - GSAP ScrollTrigger integration for section-mapped button presses (triangle/square/circle/cross), heading glyph highlights, and sound blips.
  - Frame-time performance monitor (>14ms auto-degrade DPR & lights, >18ms persistent fallback) + `prefers-reduced-motion` pre-rendered SVG still cross-fade fallback.
  - Built and verified cleanly (`npm run build`).

## Next Phase
- [ ] **Phase 3: Floating Images System & Exploded View**
  - Create crisp stylized architectural HUD SVG placeholders for all 15 image slots in `public/assets/` (to be upgraded with generated original WebP images in Phase 5).
  - Build `src/fx/floating-images.js`: layered holographic HUD frames (`<picture>` WebP + fallback, lazy-load, explicit width/height, alt text, chrome frame + HUD label), slow drift, scroll parallax, hover/phone tilt, stick-nudge response, paused when tab hidden, reduced-motion static fallback, and phone layout (3–5 smaller cards drifting safely without blocking text or buttons).
  - Wire full `/setup` exploded-controller scroll track with floating callout labels ("24 PCs", "6 Racing Rigs", "8 Console Bays", "2 VR Pods").

## Remaining Phases
- [ ] **Phase 4: Full Pages (Home, Rates, Setup, Events, Book)**
- [ ] **Phase 5: Real Original Images / IMAGE_PROMPTS.md, Sound, SEO, A11y & Responsive QA**
- [ ] **Phase 6: README & Final Verification**
