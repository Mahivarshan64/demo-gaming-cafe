import { CONFIG } from '../config.js';

export function renderRates(root) {
  root.innerHTML = `
    <section class="page-hero" data-controller-section="rates">
      <div class="shell">
        <div class="section-tag-row">
          <span class="section-glyph glyph-triangle glyph-active" aria-hidden="true"></span>
          <span>01 // Price Board</span>
        </div>
        <h1 class="section-title" style="margin-top:13px;">Rates &amp; Slot Finder</h1>
        <p class="section-lead" style="margin-top:13px;">
          Transparent INR rates at ${CONFIG.brand.name}, ${CONFIG.location.area}. Pick your rig and hours below to confirm on WhatsApp.
        </p>
      </div>
    </section>
  `;
}
