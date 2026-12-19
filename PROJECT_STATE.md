# PROJECT_STATE — NOCLIP Esports Lounge

Last updated: Phase 1 complete.

## Completed Phases
- [x] **Phase 1: Foundation, Config, Tokens, Fonts, Router & Power-Cycle Transition**
  - Vite + vanilla ES modules initialized (`three`, `gsap`, `@fontsource/unbounded`, `@fontsource/geist`, `@fontsource/geist-mono`).
  - `src/config.js` created with full 10-minute client-swap header and all business data (brand, hours, devices, INR rates, memberships, events, 6 Coimbatore reviews, 15 image slots, controller button map, exploded callouts, per-route SEO).
  - `src/styles/tokens.css`, `src/styles/base.css`, `src/styles/pages.css` implemented with Fibonacci color allocation (`#15171C` / `#22262E` / `#E8EEF7` / `#A9B1BD` / `#FF5B1F`), golden-ratio type scale from 17px, and strict Fibonacci spacing scale.
  - History API router (`src/router.js`) + 600ms CRT power-cycle transition (`src/fx/transitions.js`) with reduced-motion fade fallback.
  - Header HUD, mobile drawer, Press Start boot screen, sticky mobile action bar (`#mobile-dock`), footer, Web Audio SFX toggle (`src/fx/sound.js`), and LocalBusiness JSON-LD (`src/seo.js`).
  - `vercel.json` configured with SPA rewrites.
  - `npm run build` verified cleanly.

## Next Phase
- [ ] **Phase 2: 3D Controller (`src/fx/controller.js`)**
  - Original low-poly architectural controller in three.js (Carbon + Chrome + Signal orange studio lighting).
  - Idle float, laptop cursor tilt, mobile DeviceOrientation tilt with iOS permission button, stick drag raycasting that nudges the scene.
  - Scroll-triggered face button press + orange illumination + sound click via GSAP ScrollTrigger.
  - Low-end device (>14ms frame time auto-degrade) and `prefers-reduced-motion` pre-rendered SVG still fallback with cross-fade.

## Remaining Phases
- [ ] **Phase 3: Floating Images System & Exploded View**
- [ ] **Phase 4: Full Pages (Home, Rates, Setup, Events, Book)**
- [ ] **Phase 5: Real Original Images / IMAGE_PROMPTS.md, Sound, SEO, A11y & Responsive QA**
- [ ] **Phase 6: README & Final Verification**
