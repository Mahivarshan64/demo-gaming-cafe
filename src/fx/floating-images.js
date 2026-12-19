import { CONFIG } from '../config.js';
import { prefersReducedMotion } from './transitions.js';

/**
 * Layered Floating Holographic Image System.
 * Renders images from CONFIG.images in thin 1px Chrome HUD frames with labels.
 * - Parallax on scroll, slow organic drift, hover tilt, phone orientation tilt,
 *   and gentle nudge response when dragging the 3D controller sticks.
 * - On phone (<640px): shows 3 to 5 compact cards drifting behind & between
 *   sections at z-index 2, never blocking readable text or buttons.
 * - Pauses RAF when tab is hidden; disables drift for prefers-reduced-motion.
 */
export function createFloatingImages() {
  const layerEl = document.getElementById('floating-layer');
  if (!layerEl) {
    return { onRouteChange() {} };
  }

  let items = [];
  let rafId = 0;
  let isPaused = false;
  let currentRoute = '/';
  let stickNudge = { x: 0, y: 0 };
  let tiltOffset = { x: 0, y: 0 };
  let scrollY = window.scrollY || 0;
  const reduced = prefersReducedMotion();

  // Curated peripheral slot coordinates (% of viewport width, % of document/stage height)
  // Keeps center reading corridor clean while enveloping the lobby in depth.
  const DESKTOP_SLOTS = [
    { x: 4, y: 15, w: 220, h: 146 },
    { x: 78, y: 12, w: 236, h: 154 },
    { x: 82, y: 42, w: 210, h: 142 },
    { x: 3, y: 54, w: 228, h: 150 },
    { x: 76, y: 74, w: 232, h: 154 },
    { x: 6, y: 86, w: 216, h: 144 },
    { x: 81, y: 108, w: 224, h: 148 },
    { x: 4, y: 124, w: 214, h: 148 },
    { x: 77, y: 144, w: 234, h: 154 },
    { x: 5, y: 164, w: 220, h: 146 },
    { x: 79, y: 184, w: 218, h: 146 }
  ];

  const PHONE_SLOTS = [
    { x: 3, y: 12, w: 132, h: 90 },
    { x: 63, y: 36, w: 136, h: 92 },
    { x: 4, y: 72, w: 132, h: 90 },
    { x: 62, y: 108, w: 138, h: 94 },
    { x: 5, y: 146, w: 130, h: 88 }
  ];

  function routeToZone(path) {
    const map = {
      '/': 'home',
      '/rates': 'rates',
      '/setup': 'setup',
      '/events': 'events',
      '/book': 'book'
    };
    return map[path] || 'home';
  }

  function buildForRoute(path) {
    currentRoute = path;
    layerEl.innerHTML = '';
    items = [];

    const zone = routeToZone(path);
    const isPhone = window.innerWidth < 640;
    const isTablet = window.innerWidth >= 640 && window.innerWidth < 1024;

    let pool = CONFIG.images.filter((img) => img.zones.includes(zone));
    if (isPhone) {
      pool = pool.filter((img) => img.mobile).slice(0, 4);
      if (pool.length < 3) {
        pool = CONFIG.images.filter((img) => img.mobile).slice(0, 4);
      }
    } else if (isTablet) {
      pool = pool.slice(0, 6);
    } else {
      pool = pool.slice(0, zone === 'home' ? 10 : 6);
    }

    const slots = isPhone ? PHONE_SLOTS : DESKTOP_SLOTS;

    pool.forEach((img, idx) => {
      const slot = slots[idx % slots.length];
      const card = document.createElement('figure');
      card.className = 'holo-card';
      card.style.margin = '0';
      card.style.left = `${slot.x}%`;
      card.style.top = `${slot.y}vh`;
      card.style.width = `${isTablet ? Math.round(slot.w * 0.78) : slot.w}px`;
      card.style.height = `${isTablet ? Math.round(slot.h * 0.78) : slot.h}px`;
      card.style.opacity = isPhone ? '0.42' : zone === 'home' ? '0.68' : '0.48';

      card.innerHTML = `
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
        depth: img.depth || 0.6,
        phase: idx * 1.37 + 0.5,
        hoverX: 0,
        hoverY: 0,
        isHovered: false
      };

      if (!reduced && !isPhone) {
        card.addEventListener('pointermove', (ev) => {
          const rect = card.getBoundingClientRect();
          item.hoverX = ((ev.clientX - rect.left) / rect.width - 0.5) * 16;
          item.hoverY = ((ev.clientY - rect.top) / rect.height - 0.5) * -16;
          item.isHovered = true;
        });
        card.addEventListener('pointerleave', () => {
          item.hoverX = 0;
          item.hoverY = 0;
          item.isHovered = false;
        });
      }

      layerEl.appendChild(card);
      items.push(item);
    });

    if (!reduced && !rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function tick(ts) {
    if (isPaused || reduced) {
      rafId = 0;
      return;
    }

    const t = ts * 0.001;
    const vh = window.innerHeight || 800;

    for (let i = 0; i < items.length; i += 1) {
      const it = items[i];
      const parallaxY = -scrollY * (0.14 + it.depth * 0.28);
      const driftX = Math.sin(t * (0.32 + it.depth * 0.18) + it.phase) * 10;
      const driftY = Math.cos(t * (0.26 + it.depth * 0.14) + it.phase) * 12;

      const nudgeX = stickNudge.x * (22 * it.depth) + tiltOffset.x * (18 * it.depth);
      const nudgeY = stickNudge.y * (18 * it.depth) + tiltOffset.y * (14 * it.depth);

      const totalX = driftX + nudgeX;
      const totalY = parallaxY + driftY + nudgeY;

      // Keep off-screen cards cheap by skipping tilt math when far outside viewport
      const rotX = it.isHovered ? it.hoverY : tiltOffset.y * -4;
      const rotY = it.isHovered ? it.hoverX : tiltOffset.x * 4;
      const scale = it.isHovered ? 1.04 : 1;

      if (Math.abs(totalY) < vh * 3.5) {
        it.el.style.transform = `translate3d(${totalX.toFixed(1)}px, ${totalY.toFixed(1)}px, 0) perspective(680px) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) scale(${scale})`;
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  window.addEventListener(
    'scroll',
    () => {
      scrollY = window.scrollY || 0;
    },
    { passive: true }
  );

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
    resizeTimer = window.setTimeout(() => buildForRoute(currentRoute), 180);
  });

  document.addEventListener('visibilitychange', () => {
    isPaused = document.hidden;
    if (!isPaused && !reduced && !rafId && items.length) {
      rafId = requestAnimationFrame(tick);
    }
  });

  return {
    onRouteChange: buildForRoute
  };
}
