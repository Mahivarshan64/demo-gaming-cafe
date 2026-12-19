import { CONFIG } from '../config.js';

export function renderEvents(root) {
  root.innerHTML = `
    <section class="page-hero" data-controller-section="events">
      <div class="shell">
        <div class="section-tag-row">
          <span class="section-glyph glyph-circle glyph-active" aria-hidden="true"></span>
          <span>03 // Tournaments &amp; LAN</span>
        </div>
        <h1 class="section-title" style="margin-top:13px;">${CONFIG.events.nextTournament.title}</h1>
        <p class="section-lead" style="margin-top:13px;">
          ${CONFIG.events.nextTournament.prizePool} weekly prize pool, late-night LAN rows, and private squad bookings.
        </p>
      </div>
    </section>
  `;
}
