import { CONFIG } from '../config.js';

export function renderBook(root) {
  root.innerHTML = `
    <section class="page-hero" data-controller-section="book">
      <div class="shell">
        <div class="section-tag-row">
          <span class="section-glyph glyph-cross glyph-active" aria-hidden="true"></span>
          <span>04 // Instant WhatsApp Desk</span>
        </div>
        <h1 class="section-title" style="margin-top:13px;">Book your slot</h1>
        <p class="section-lead" style="margin-top:13px;">
          ${CONFIG.location.address}. ${CONFIG.hours.summary}
        </p>
      </div>
    </section>
  `;
}
