# NOCLIP Esports Lounge (IONROOK Demo)

A futuristic esports-arena HUD demo built with **Vite + plain HTML, CSS, ES Modules, Three.js, and GSAP + ScrollTrigger** (no framework). Designed by **IONROOK** to sell gaming cafes and esports lounges by pushing every page toward instant **WhatsApp slot booking**, while being 100% re-brandable from one config file in 10 minutes.

---

## 1. Run Locally

### Dependencies installed
```bash
npm install three gsap @fontsource/unbounded @fontsource/geist @fontsource/geist-mono
npm install -D vite
```

### Start dev server (accessible on your phone over Wi-Fi)
```bash
npm install
npm run dev
```
Vite binds `--host` automatically (`vite.config.js`), so open the **Network** URL shown in the terminal on your phone to test 3D tilt, touch stick-dragging, and the sticky mobile dock.

### Production build & local preview
```bash
npm run build
npm run preview
```

---

## 2. Swap In a Real Gaming Cafe in 10 Minutes

Every piece of business data, SEO metadata, JSON-LD schema, WhatsApp message, live open/closed schedule, and 3D exploded-view callout comes from **`src/config.js`**.

1. **Brand & Accent (2 min)**: Open `src/config.js` and edit `brand.name`, `brand.shortName`, `brand.tagline`, and `theme.accent` (the CSS tokens and 3D controller LED/emissive color update automatically on load).
2. **Location & WhatsApp (2 min)**: Update `location` (`city`, `area`, `address`, `landmark`, `parking`, `directionsUrl`, `mapEmbedUrl`) and `contact` (`phone`, `phoneHref`, `whatsapp` as country code + digits with no `+` or spaces, e.g. `"919876543210"`).
3. **Hours, Rigs & INR Rates (3 min)**: Update `hours.schedule` (`0` = Sun to `6` = Sat; use `25` for `01:00` next morning), `devices`, `nightPass`, and `memberships`. Update `explodedCallouts` if seat counts change.
4. **Events & Reviews (2 min)**: Set `events.nextTournament.dateISO` (or leave `null` to auto-target the upcoming Friday 19:00 IST), update `prizePool`, `leaderboard`, and replace the 6 sample player quotes in `reviews.items`.
5. **Photos (1 min)**: Replace the `.webp` and `.jpg` files in `public/assets/` using the same filenames listed in `CONFIG.images` (keep each `.webp` under ~50 KB). See `IMAGE_PROMPTS.md` for all 15 original Nano Banana prompts if generating fresh arena visuals.
6. **Optional WhatsApp Alerts Automation**: Open `src/pages/book.js`, search for `AUTOMATION HOOK`, and uncomment the `fetch()` call pointing to your client's n8n webhook or WhatsApp Business Cloud API endpoint.

---

## 3. Deploy to Vercel

`vercel.json` is already configured with SPA rewrites so `/`, `/rates`, `/setup`, `/events`, and `/book` resolve cleanly on hard refresh, plus immutable cache headers for `/assets/*`.

### Option A: Vercel CLI
```bash
npx vercel
# For production:
npx vercel --prod
```

### Option B: GitHub + Vercel Dashboard
1. Push this repository to GitHub (private or client repo).
2. Import the repository in Vercel.
3. Framework preset: **Vite** (`npm run build`, output directory: `dist`).
4. Click **Deploy**.

---

## 4. Responsive & Phone QA Checklist

Verify these on your phone (`390x844`), tablet (`768x1024`), and laptop (`1440x900`):

- [ ] **Boot Screen (`/`)**: "Press start" pulses cleanly; any tap, click, or key enters immediately.
- [ ] **3D Controller**: Sits at the top ~50vh on phone and right 61.8% on laptop; tilts toward cursor on laptop and phone gyroscope on mobile (on iOS Safari, tap **Enable tilt** in the bottom-right corner).
- [ ] **Interactive Sticks**: Drag either analog stick with mouse or finger and verify it tilts and gently nudges the scene and floating images.
- [ ] **Scroll-Triggered Face Buttons**: Scroll down `/` and confirm the controller rotates toward you and presses + lights up **Triangle** (Rates), **Square** (Setup), **Circle** (Events), and **Cross** (Book), matching each section heading's glyph.
- [ ] **Sound Toggle**: Click **SFX off** in the header to toggle **SFX on**; verify soft tactile clicks fire on controller button presses and persist across reload.
- [ ] **Exploded View (`/setup`)**: Scroll through the hardware stage and verify shell, sticks, buttons, and glowing orange core separate with live stat labels ("24 PCs", "6 Racing Rigs", "8 Console Bays", "2 VR Pods") and snap back together.
- [ ] **Slot Finder (`/rates`)**: Select PC + 5 hours + 1 player and verify the live total shows **₹350** with the 5-hour bundle savings note, and **Book on WhatsApp** opens a pre-filled `wa.me` message.
- [ ] **Events (`/events`)**: Confirm the Friday tournament countdown ticks every second and group booking CTAs pre-fill WhatsApp.
- [ ] **Booking Form (`/book`)**: Confirm labels sit above every input, live estimate updates, WhatsApp submit formats cleanly, tournament alerts opt-in shows confirmation feedback, and the sticky phone bottom bar (**Book slot / Call / Directions**) never covers form fields or the footer.
- [ ] **Reduced Motion**: Enable "Reduce motion" in OS accessibility settings and confirm the 3D controller switches to the pre-rendered architectural SVG still with simple cross-fades and zero floating drift.
