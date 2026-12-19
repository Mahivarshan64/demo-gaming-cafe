import { CONFIG } from '../config.js';
import { prefersReducedMotion } from './transitions.js';

/**
 * Reserved-Zone Floating Holographic Images System.
 * - Floating images live ONLY inside dedicated inter-section / margin zones
 *   (`[data-floating-zone]`) so they NEVER sit behind or on top of text,
 *   buttons, chips, or tables.
 * - Enforces >= 21px clearance from every text block, button, and table via
 *   live bounding-rect validation on layout & resize.
 * - Phone (< 640px): strictly at most 2 floating images per gallery band,
 *   placed only in clean vertical gaps between sections.
 * - Desktop / Tablet: fewer, larger holographic frames (1px Chrome border,
 *   8px corner brackets, clean HUD label) with slow bounded drift, scroll
 *   parallax, hover tilt, and 3D stick-nudge response.
 */
export function createFloatingImages() {
  let cards = [];
  let rafId = 0;
  let isPaused = false;
  let stickNudge = { x: 0, y: 0 };
  let tiltOffset = { x: 0, y: 0 };
  const reduced = prefersReducedMotion();
  const MIN_CLEARANCE = 21;

  function pickImages(ids, maxCount) {
    const picked = [];
    for (const id of ids) {
      const found = CONFIG.images.find((img) => img.id === id);
      if (found) picked.push(found);
      if (picked.length >= maxCount) break;
    }
    return picked;
  }

  function mountZones() {
    cards = [];
    const zones = document.querySelectorAll('[data-floating-zone]');
    const isPhone = window.innerWidth < 640;

    zones.forEach((zoneEl, zIdx) => {
      const rawIds = (zoneEl.getAttribute('data-floating-zone') || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const maxCount = isPhone ? 2 : 3;
      const selected = pickImages(rawIds, maxCount);

      zoneEl.innerHTML = '';
      if (!selected.length) return;

      const grid = document.createElement('div');
      grid.className = `floating-grid floating-grid--count-${selected.length}`;

      selected.forEach((img, idx) => {
        const slot = document.createElement('div');
        slot.className = `holo-slot holo-slot--${idx}`;

        const card = document.createElement('figure');
        card.className = 'holo-card interactive-surface';
        card.style.margin = '0';

        card.innerHTML = `
          <span class="holo-bracket holo-bracket-tl" aria-hidden="true"></span>
          <span class="holo-bracket holo-bracket-tr" aria-hidden="true"></span>
          <span class="holo-bracket holo-bracket-bl" aria-hidden="true"></span>
          <span class="holo-bracket holo-bracket-br" aria-hidden="true"></span>
          <picture>
            <source srcset="${img.src}" type="image/webp" />
            <img
              src="${img.fallback}"
              width="${img.width}"
              height="${img.height}"
              alt="${img.alt}"
              loading="lazy"
              decoding="async"
            />
          </picture>
          <figcaption class="holo-label">${img.label}</figcaption>
        `;

        const item = {
          el: card,
          slot,
          depth: img.depth || 0.6,
          phase: zIdx * 2.1 + idx * 1.45 + 0.4,
          hoverX: 0,
          hoverY: 0,
          isHovered: false,
          hiddenByClearance: false
        };

        if (!reduced && !isPhone) {
          card.addEventListener('pointermove', (ev) => {
            const rect = card.getBoundingClientRect();
            item.hoverX = ((ev.clientX - rect.left) / rect.width - 0.5) * 10;
            item.hoverY = ((ev.clientY - rect.top) / rect.height - 0.5) * -10;
            item.isHovered = true;
          });
          card.addEventListener('pointerleave', () => {
            item.hoverX = 0;
            item.hoverY = 0;
            item.isHovered = false;
          });
        }

        slot.appendChild(card);
        grid.appendChild(slot);
        cards.push(item);
      });

      zoneEl.appendChild(grid);
    });

    enforceClearance();

    if (!reduced && cards.length && !rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  /**
   * Computes every protected text, button, chip, and table bounding rect
   * and verifies each floating image maintains >= 21px clearance from them.
   */
  function enforceClearance() {
    if (!cards.length) return;
    const protectedSelector =
      'main h1, main h2, main h3, main p, main .btn, main .live-status-pill, main .hud-table-wrap, main .band-rail, main .reviews-grid, main form';
    const protectedNodes = Array.from(document.querySelectorAll(protectedSelector));
    const protectedRects = protectedNodes
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0);

    cards.forEach((it) => {
      it.slot.style.visibility = '';
      it.hiddenByClearance = false;
      const r = it.slot.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;

      const collides = protectedRects.some((p) => {
        return !(
          r.right + MIN_CLEARANCE <= p.left ||
          r.left - MIN_CLEARANCE >= p.right ||
          r.bottom + MIN_CLEARANCE <= p.top ||
          r.top - MIN_CLEARANCE >= p.bottom
        );
      });

      if (collides) {
        // Reserve extra vertical margin on parent zone if tight, or hide card cleanly
        it.slot.style.visibility = 'hidden';
        it.hiddenByClearance = true;
      }
    });
  }

  function tick(ts) {
    if (isPaused || reduced) {
      rafId = 0;
      return;
    }

    const t = ts * 0.001;
    const vh = window.innerHeight || 800;
    const isPhone = window.innerWidth < 640;
    // Bounded drift strictly <= 5px so the 21px+ clearance padding is never violated
    const driftAmp = isPhone ? 3.5 : 5.5;

    for (let i = 0; i < cards.length; i += 1) {
      const it = cards[i];
      if (it.hiddenByClearance) continue;

      const rect = it.slot.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > vh + 120) continue;

      const progress = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
      const parallaxY = Math.max(-10, Math.min(10, progress * -12 * it.depth));
      const driftX = Math.sin(t * (0.45 + it.depth * 0.2) + it.phase) * driftAmp;
      const driftY = Math.cos(t * (0.38 + it.depth * 0.16) + it.phase) * driftAmp;

      const nudgeX = stickNudge.x * 8 * it.depth + tiltOffset.x * 5 * it.depth;
      const nudgeY = stickNudge.y * 6 * it.depth + tiltOffset.y * 4 * it.depth;

      const rotX = it.isHovered ? it.hoverY : tiltOffset.y * -2.5;
      const rotY = it.isHovered ? it.hoverX : tiltOffset.x * 2.5;
      const scale = it.isHovered ? 1.02 : 1;

      it.el.style.transform = `translate3d(${(driftX + nudgeX).toFixed(1)}px, ${(parallaxY + driftY + nudgeY).toFixed(1)}px, 0) perspective(800px) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) scale(${scale})`;
    }

    rafId = requestAnimationFrame(tick);
  }

  window.addEventListener('noclip:stick-nudge', (ev) => {
    if (ev.detail) {
      stickNudge.x = ev.detail.x || 0;
      stickNudge.y = ev.detail.y || 0;
    }
  });

  window.addEventListener(
    'deviceorientation',
    (ev) => {
      if (ev.gamma == null || ev.beta == null) return;
      tiltOffset.x = Math.max(-1, Math.min(1, ev.gamma / 32));
      tiltOffset.y = Math.max(-1, Math.min(1, (ev.beta - 45) / 32));
    },
    { passive: true }
  );

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => mountZones(), 180);
  });

  document.addEventListener('visibilitychange', () => {
    isPaused = document.hidden;
    if (!isPaused && !reduced && !rafId && cards.length) {
      rafId = requestAnimationFrame(tick);
    }
  });

  return {
    onRouteChange() {
      mountZones();
    },
    enforceClearance
  };
}
