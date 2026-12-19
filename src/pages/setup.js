import { CONFIG } from '../config.js';

export function renderSetup(root) {
  root.innerHTML = `
    <section class="page-hero" data-controller-section="setup">
      <div class="shell">
        <div class="section-tag-row">
          <span class="section-glyph glyph-square glyph-active" aria-hidden="true"></span>
          <span>02 // Arena Hardware</span>
        </div>
        <h1 class="section-title" style="margin-top:13px;">Inside ${CONFIG.brand.shortName}</h1>
        <p class="section-lead" style="margin-top:13px;">
          Every station calibrated for competitive frame pacing, clean acoustics, and long sessions.
        </p>
      </div>
    </section>
  `;
}
