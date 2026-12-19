import { CONFIG, getArenaLiveStatus } from '../config.js';

export function renderHome(root) {
  const status = getArenaLiveStatus();
  root.innerHTML = `
    <section class="hero-section" data-controller-section="home">
      <div class="shell hero-layout">
        <div class="hero-copy">
          <div class="live-status-pill" aria-live="polite">
            <span class="status-dot ${status.isOpen ? '' : 'is-closed'}" aria-hidden="true"></span>
            <span id="live-status-text">${status.statusText}</span>
          </div>
          <h1 class="hero-title">${CONFIG.brand.shortName}</h1>
          <p class="hero-tagline">${CONFIG.brand.tagline}</p>
          <p class="section-lead">${CONFIG.brand.heroSummary}</p>
          <div class="hero-actions">
            <a href="/book" class="btn btn-primary" data-link>
              <span class="nav-glyph glyph-cross" aria-hidden="true"></span>
              <span>Book a slot</span>
            </a>
            <a href="${CONFIG.contact.phoneHref}" class="btn btn-ghost">
              <span>Call ${CONFIG.contact.phone}</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <section class="band controller-band" data-controller-section="rates">
      <div class="shell">
        <div class="band-rail hud-frame">
          <div class="section-tag-row">
            <span class="section-glyph glyph-triangle" aria-hidden="true"></span>
            <span>Rates &amp; Passes</span>
          </div>
          <h2 class="section-title--md" style="margin-top:13px;">Clear hourly boards. Instant slot math.</h2>
          <p class="section-lead" style="margin-top:13px;">PCs from ₹80/hour, 5-hour packs, console bays for four, and queue-skipping memberships.</p>
          <div style="margin-top:21px;">
            <a href="/rates" class="btn" data-link>Open price board</a>
          </div>
        </div>
      </div>
    </section>

    <section class="band controller-band" data-controller-section="setup">
      <div class="shell">
        <div class="band-rail band-rail--right hud-frame">
          <div class="section-tag-row">
            <span class="section-glyph glyph-square" aria-hidden="true"></span>
            <span>Arena Setup</span>
          </div>
          <h2 class="section-title--md" style="margin-top:13px;">240Hz rigs, 65-inch bays, linked sim grid.</h2>
          <p class="section-lead" style="margin-top:13px;">Built like a competitive LAN stage in ${CONFIG.location.area}, not a cramped backroom.</p>
          <div style="margin-top:21px;">
            <a href="/setup" class="btn" data-link>Inspect the hardware</a>
          </div>
        </div>
      </div>
    </section>

    <section class="band controller-band" data-controller-section="events">
      <div class="shell">
        <div class="band-rail hud-frame">
          <div class="section-tag-row">
            <span class="section-glyph glyph-circle" aria-hidden="true"></span>
            <span>Events &amp; Finals</span>
          </div>
          <h2 class="section-title--md" style="margin-top:13px;">${CONFIG.events.nextTournament.prizePool} every Friday night.</h2>
          <p class="section-lead" style="margin-top:13px;">Weekly brackets, late-night LAN rows, birthday squad takeovers, and college team scrims.</p>
          <div style="margin-top:21px;">
            <a href="/events" class="btn" data-link>View schedule</a>
          </div>
        </div>
      </div>
    </section>

    <section class="band controller-band" data-controller-section="book">
      <div class="shell">
        <div class="band-rail band-rail--right hud-frame hud-frame--active">
          <div class="section-tag-row">
            <span class="section-glyph glyph-cross glyph-active" aria-hidden="true"></span>
            <span>Lock Your Seat</span>
          </div>
          <h2 class="section-title--md" style="margin-top:13px;">Pick your rig. Confirm on WhatsApp in 20 seconds.</h2>
          <p class="section-lead" style="margin-top:13px;">${CONFIG.hours.summary}</p>
          <div style="margin-top:21px;">
            <a href="/book" class="btn btn-primary" data-link>Book on WhatsApp</a>
          </div>
        </div>
      </div>
    </section>
  `;
}
