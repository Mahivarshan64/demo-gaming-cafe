# PROJECT_STATE — NOCLIP Esports Lounge

Last updated: Phase 3 complete.

## Completed Phases
- [x] **Phase 1: Foundation, Config, Tokens, Fonts, Router & Power-Cycle Transition**
- [x] **Phase 2: 3D Controller Engine (`src/fx/controller.js` + `src/fx/controller-fallback.js`)**
- [x] **Phase 3: Floating Holographic Images & Exploded View (`src/fx/floating-images.js` + `src/pages/setup.js`)**
  - Built layered floating holographic HUD frames (`<picture>` WebP + fallback SVG, lazy-load, explicit width/height, HUD labels) with slow drift, depth parallax, hover/orientation tilt, and stick-nudge reaction.
  - Phone-safe layout: 3–4 compact cards at peripheral/inter-section zones behind main text, zero overlap on buttons or inputs.
  - Generated 15 architectural HUD SVG fallback placeholders in `public/assets/*.svg` (to be paired with Nano Banana generated WebP assets in Phase 5).
  - Wired `/setup` exploded-controller scroll track with live 3D layer separation, projected callout labels ("24 PCs", "6 Racing Rigs", "8 Console Bays", "2 VR Pods"), and full zone specifications.
  - Verified clean build (`npm run build`).

## Next Phase
- [ ] **Phase 4: Full Pages (Home, Rates, Setup, Events, Book)**
  - Home (`/`): live status updating every minute, key arena metrics strip, scroll-mapped button sections with real teaser data, 6 Coimbatore player reviews + aggregate rating, strong WhatsApp booking CTAs.
  - Rates (`/rates`): HUD price board (aligned columns, mono numbers), Night Pass bar, Bronze/Silver/Gold memberships, interactive Slot Finder (device, date, start time, hours/sessions, players -> live price calculation including 5-hour PC pack optimization -> pre-filled WhatsApp booking button).
  - Events (`/events`): Live second-by-second countdown to next Friday tournament, ₹10,000 prize pool, WhatsApp registration, past winners leaderboard table, LAN nights, birthday & college squad bookings.
  - Book (`/book`): WhatsApp booking form (pre-filled from query params if coming from Rates/Setup, neat structured WhatsApp message), "Get tournament alerts on WhatsApp" sign-up (front-end state + commented n8n / WhatsApp Business API hook), map embed, address, hours, parking.

## Remaining Phases
- [ ] **Phase 5: Real Original Images + IMAGE_PROMPTS.md, Sound, SEO, A11y & Responsive QA**
- [ ] **Phase 6: README & Final Verification**
