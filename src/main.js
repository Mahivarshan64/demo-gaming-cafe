import '@fontsource/unbounded/latin-400.css';
import '@fontsource/unbounded/latin-500.css';
import '@fontsource/unbounded/latin-600.css';
import '@fontsource/geist/latin-400.css';
import '@fontsource/geist/latin-500.css';
import '@fontsource/geist/latin-600.css';
import '@fontsource/geist-mono/latin-400.css';
import '@fontsource/geist-mono/latin-500.css';
import '@fontsource/geist-mono/latin-600.css';

import './styles/tokens.css';
import './styles/base.css';
import './styles/pages.css';

import { CONFIG } from './config.js';
import { applyThemeTokens, injectLocalBusinessSchema } from './seo.js';
import { createRouter } from './router.js';
import { initSound } from './fx/sound.js';
import { createControllerEngine } from './fx/controller.js';
import { createFloatingImages } from './fx/floating-images.js';

import { renderHome } from './pages/home.js';
import { renderRates } from './pages/rates.js';
import { renderSetup } from './pages/setup.js';
import { renderEvents } from './pages/events.js';
import { renderBook } from './pages/book.js';

function hydrateShellFromConfig() {
  document.querySelectorAll('[data-brand-short]').forEach((el) => {
    el.textContent = CONFIG.brand.shortName;
  });
  document.querySelectorAll('[data-brand-sub]').forEach((el) => {
    el.textContent = CONFIG.brand.subline.toUpperCase();
  });

  const bootBrand = document.querySelector('[data-boot-brand]');
  const bootLoc = document.querySelector('[data-boot-loc]');
  if (bootBrand) bootBrand.textContent = `${CONFIG.brand.shortName} // ARENA HUD`;
  if (bootLoc) bootLoc.textContent = `${CONFIG.location.area.toUpperCase()} · ${CONFIG.location.city.toUpperCase()}`;

  const dockCall = document.getElementById('dock-call');
  const dockDir = document.getElementById('dock-directions');
  if (dockCall) dockCall.href = CONFIG.contact.phoneHref;
  if (dockDir) dockDir.href = CONFIG.location.directionsUrl;

  const footer = document.getElementById('site-footer');
  if (footer) {
    footer.innerHTML = `
      <div class="shell">
        <div class="footer-grid">
          <div>
            <div class="footer-brand">${CONFIG.brand.name}</div>
            <p class="muted" style="font-size:15px;">${CONFIG.brand.tagline} ${CONFIG.hours.summary}</p>
            <p class="mono muted" style="font-size:13px; margin-top:13px;">${CONFIG.location.address}</p>
          </div>
          <div>
            <div class="footer-col-title">Arena Navigation</div>
            <ul class="footer-links">
              <li><a href="/" data-link>Lobby</a></li>
              <li><a href="/rates" data-link>Rates &amp; Slot Finder</a></li>
              <li><a href="/setup" data-link>Arena Setup</a></li>
              <li><a href="/events" data-link>Tournaments &amp; LAN</a></li>
              <li><a href="/book" data-link>Book a Slot</a></li>
            </ul>
          </div>
          <div>
            <div class="footer-col-title">Direct Desk</div>
            <ul class="footer-links">
              <li><a href="${CONFIG.contact.phoneHref}">${CONFIG.contact.phone}</a></li>
              <li><a href="${CONFIG.location.directionsUrl}" target="_blank" rel="noopener noreferrer">Get directions (${CONFIG.location.area})</a></li>
              <li><a href="/book" data-link>WhatsApp instant booking</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>${CONFIG.brand.demoNotice}</span>
          <a class="studio-credit" href="${CONFIG.brand.studio.url}" target="_blank" rel="noopener noreferrer">${CONFIG.brand.studio.label}</a>
        </div>
      </div>
    `;
  }
}

function initMobileMenu() {
  const toggle = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');
  if (!toggle || !drawer) return;

  toggle.addEventListener('click', () => {
    const nextOpen = drawer.hidden;
    drawer.hidden = !nextOpen;
    toggle.setAttribute('aria-expanded', String(nextOpen));
  });
}

function initButtonFlashFeedback() {
  document.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('.btn, .dock-btn');
    if (!btn) return;
    btn.classList.add('is-flashing');
    window.setTimeout(() => btn.classList.remove('is-flashing'), 140);
  });
}

function initBootScreen() {
  const boot = document.getElementById('boot-screen');
  if (!boot) return;

  const isHome = window.location.pathname === '/' || window.location.pathname === '';
  let seen = false;
  try {
    seen = window.sessionStorage.getItem('noclip_boot_seen') === '1';
  } catch {
    seen = false;
  }

  if (!isHome || seen) {
    boot.hidden = true;
    return;
  }

  boot.hidden = false;

  const dismiss = () => {
    if (boot.classList.contains('is-exiting')) return;
    boot.classList.add('is-exiting');
    try {
      window.sessionStorage.setItem('noclip_boot_seen', '1');
    } catch {
      // ignore
    }
    window.removeEventListener('keydown', dismiss);
    window.setTimeout(() => {
      boot.hidden = true;
    }, 340);
  };

  boot.addEventListener('click', dismiss, { once: true });
  window.addEventListener('keydown', dismiss, { once: true });
}

function boot() {
  applyThemeTokens();
  injectLocalBusinessSchema();
  hydrateShellFromConfig();
  initSound(document.getElementById('sound-toggle'));
  initMobileMenu();
  initButtonFlashFeedback();
  initBootScreen();

  const mountEl = document.getElementById('main-content');
  const controller = createControllerEngine();
  const floatingImages = createFloatingImages();

  createRouter({
    mountEl,
    routes: {
      '/': renderHome,
      '/rates': renderRates,
      '/setup': renderSetup,
      '/events': renderEvents,
      '/book': renderBook
    },
    onRouteChange(path) {
      controller.onRouteChange(path);
      floatingImages.onRouteChange(path);
      window.dispatchEvent(new CustomEvent('noclip:route', { detail: { path } }));
    }
  });
}

boot();
