import { runPowerCycleTransition } from './fx/transitions.js';
import { updateRouteMeta } from './seo.js';

export function createRouter({ routes, mountEl, onRouteChange }) {
  let currentPath = null;
  let currentCleanup = null;
  let isTransitioning = false;

  function normalizePath(rawPath) {
    const clean = (rawPath || '/').split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
    return routes[clean] ? clean : '/';
  }

  function updateNavHighlight(path) {
    document.querySelectorAll('[data-route]').forEach((link) => {
      const active = link.getAttribute('data-route') === path;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function closeMobileDrawer() {
    const drawer = document.getElementById('mobile-nav-drawer');
    const toggle = document.getElementById('menu-toggle');
    if (drawer && !drawer.hidden) {
      drawer.hidden = true;
    }
    if (toggle) {
      toggle.setAttribute('aria-expanded', 'false');
    }
  }

  async function render(path, { transition = true, push = false, query = '', hash = '' } = {}) {
    const targetPath = normalizePath(path);
    if (isTransitioning) return;
    if (targetPath === currentPath && !query && !hash) {
      closeMobileDrawer();
      return;
    }

    isTransitioning = true;
    closeMobileDrawer();

    const swapDom = async () => {
      if (typeof currentCleanup === 'function') {
        try {
          currentCleanup();
        } catch (err) {
          console.error('Route cleanup error:', err);
        }
        currentCleanup = null;
      }

      const routeHandler = routes[targetPath];
      const searchParams = new URLSearchParams(query || window.location.search);
      const result = routeHandler(mountEl, { path: targetPath, searchParams, navigate });
      currentCleanup = typeof result === 'function' ? result : null;
      currentPath = targetPath;

      if (push) {
        const nextUrl = `${targetPath}${query ? `?${query}` : ''}${hash ? `#${hash}` : ''}`;
        window.history.pushState({ path: targetPath }, '', nextUrl);
      }

      if (hash) {
        const targetEl = document.getElementById(hash);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
        } else {
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        }
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
      updateNavHighlight(targetPath);
      updateRouteMeta(targetPath);

      if (typeof onRouteChange === 'function') {
        onRouteChange(targetPath);
      }
    };

    try {
      if (transition && currentPath !== null) {
        await runPowerCycleTransition(swapDom);
      } else {
        await swapDom();
      }
    } finally {
      isTransitioning = false;
    }
  }

  function navigate(href) {
    const url = new URL(href, window.location.origin);
    if (url.origin !== window.location.origin) {
      window.open(href, '_blank', 'noopener,noreferrer');
      return;
    }
    const query = url.search.replace(/^\?/, '');
    const hash = url.hash.replace(/^#/, '');
    render(url.pathname, { transition: true, push: true, query, hash });
  }

  // Intercept internal [data-link] clicks
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    const link = event.target.closest('a[data-link]');
    if (!link) return;
    event.preventDefault();
    navigate(link.getAttribute('href') || '/');
  });

  // Handle browser back / forward
  window.addEventListener('popstate', () => {
    render(window.location.pathname, { transition: true, push: false });
  });

  // Initial mount (no transition delay)
  render(window.location.pathname, { transition: false, push: false });

  return { navigate, getCurrentPath: () => currentPath };
}
