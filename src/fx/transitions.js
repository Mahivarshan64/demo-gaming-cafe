/**
 * Power-cycle route transition (~600ms).
 * Collapses the viewport to a thin horizontal monitor line, swaps DOM,
 * then powers back on with a Signal orange scanline sweep.
 * Falls back to a simple opacity fade under prefers-reduced-motion.
 */

export function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export async function runPowerCycleTransition(onMidpoint) {
  const overlay = document.getElementById('power-transition');
  const main = document.getElementById('main-content');

  if (!overlay || !main) {
    await onMidpoint();
    return;
  }

  // Accessible fallback: simple cross-fade
  if (prefersReducedMotion()) {
    main.style.transition = 'opacity 140ms ease-out';
    main.style.opacity = '0';
    await wait(140);
    await onMidpoint();
    main.style.opacity = '1';
    await wait(140);
    main.style.transition = '';
    return;
  }

  const topShutter = overlay.querySelector('.power-shutter-top');
  const bottomShutter = overlay.querySelector('.power-shutter-bottom');
  const line = overlay.querySelector('.power-line');
  const scanline = overlay.querySelector('.power-scanline');

  overlay.classList.add('is-active');

  // Phase A: Monitor power-off collapse (~260ms)
  topShutter.style.transition = 'transform 220ms cubic-bezier(0.7, 0, 0.84, 0)';
  bottomShutter.style.transition = 'transform 220ms cubic-bezier(0.7, 0, 0.84, 0)';
  line.style.transition = 'transform 160ms ease-out, opacity 160ms ease-out';

  topShutter.style.transform = 'scaleY(1)';
  bottomShutter.style.transform = 'scaleY(1)';

  await wait(150);

  line.style.opacity = '1';
  line.style.transform = 'scaleX(1)';
  await wait(110);

  // Midpoint: swap page route DOM while screen is dark
  await onMidpoint();

  // Phase B: Power-on line collapse + vertical scanline sweep (~340ms)
  line.style.transition = 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms ease-out';
  line.style.transform = 'scaleX(0.18)';
  line.style.opacity = '0';

  topShutter.style.transition = 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)';
  bottomShutter.style.transition = 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)';
  topShutter.style.transform = 'scaleY(0)';
  bottomShutter.style.transform = 'scaleY(0)';

  scanline.style.transition = 'none';
  scanline.style.transform = 'translateY(0)';
  scanline.style.opacity = '0.9';
  // Force style flush for crisp sweep
  void scanline.offsetHeight;
  scanline.style.transition = 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1), opacity 320ms ease-out';
  scanline.style.transform = 'translateY(100vh)';
  scanline.style.opacity = '0';

  await wait(340);

  overlay.classList.remove('is-active');
  topShutter.style.transition = '';
  bottomShutter.style.transition = '';
  line.style.transition = '';
  scanline.style.transition = '';
}

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}
