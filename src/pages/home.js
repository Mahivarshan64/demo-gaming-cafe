import { CONFIG, getArenaLiveStatus, buildWhatsAppUrl } from '../config.js';

export function renderHome(root) {
  const status = getArenaLiveStatus();
  const quickWa = buildWhatsAppUrl(
    `Hi ${CONFIG.brand.shortName}! I'd like to book a gaming slot today at ${CONFIG.location.area}.`
  );

  const pc = CONFIG.devices.find((d) => d.id === 'pc');
  const consoleBay = CONFIG.devices.find((d) => d.id === 'console');
  const vr = CONFIG.devices.find((d) => d.id === 'vr');
  const racing = CONFIG.devices.find((d) => d.id === 'racing');

  root.innerHTML = `
    <!-- Hero Section -->
    <section class="hero-section" data-controller-section="home">
      <div class="shell hero-layout">
        <div class="hero-copy">
          <div class="live-status-pill" aria-live="polite">
            <span id="live-status-dot" class="status-dot ${status.isOpen ? '' : 'is-closed'}" aria-hidden="true"></span>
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

          <div class="hero-meta-strip" aria-label="Arena highlights">
            <div>
              <span class="meta-datum-val">${pc.count}</span>
              <span class="meta-datum-key">RTX PCs · 240Hz</span>
            </div>
            <div>
              <span class="meta-datum-val">0${consoleBay.count}</span>
              <span class="meta-datum-key">65-inch console bays</span>
            </div>
            <div>
              <span class="meta-datum-val">0${racing.count} + 0${vr.count}</span>
              <span class="meta-datum-key">Sim rigs &amp; VR pods</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Scroll Section 1: Rates (Triangle Button) -->
    <section class="band controller-band" data-controller-section="rates">
      <div class="shell">
        <div class="band-rail hud-frame interactive-surface">
          <div class="section-tag-row">
            <span class="section-glyph glyph-triangle" aria-hidden="true"></span>
            <span>Triangle // Rates &amp; Passes</span>
          </div>
          <h2 class="section-title--md" style="margin-top:13px;">Honest hourly rates. Live slot pricing.</h2>
          <p class="section-lead" style="margin-top:13px;">
            Walk in for an hour or lock in a 5-hour grind pack. Members skip the evening queue automatically.
          </p>
          <ul class="teaser-list">
            <li>
              <span class="teaser-list-label">${pc.name} (${pc.count} seats)</span>
              <span class="teaser-list-val">${pc.rateLabel} · ${pc.packLabel}</span>
            </li>
            <li>
              <span class="teaser-list-label">${consoleBay.name} (${consoleBay.count} bays)</span>
              <span class="teaser-list-val">${consoleBay.rateLabel} (up to 4)</span>
            </li>
            <li>
              <span class="teaser-list-label">${vr.name} / ${racing.name}</span>
              <span class="teaser-list-val">₹200 (30m) / ₹150 (20m)</span>
            </li>
            <li>
              <span class="teaser-list-label">${CONFIG.nightPass.name}</span>
              <span class="teaser-list-val">₹${CONFIG.nightPass.price} · Fri &amp; Sat</span>
            </li>
          </ul>
          <div style="display:flex; flex-wrap:wrap; gap:13px;">
            <a href="/rates" class="btn btn-primary" data-link>Open slot finder</a>
            <a href="${quickWa}" class="btn btn-ghost" target="_blank" rel="noopener noreferrer">WhatsApp desk</a>
          </div>
        </div>
      </div>
    </section>

    <!-- Scroll Section 2: Setup (Square Button) -->
    <section class="band controller-band" data-controller-section="setup">
      <div class="shell">
        <div class="band-rail band-rail--right hud-frame interactive-surface">
          <div class="section-tag-row">
            <span class="section-glyph glyph-square" aria-hidden="true"></span>
            <span>Square // Arena Setup</span>
          </div>
          <h2 class="section-title--md" style="margin-top:13px;">Tuned like an esports stage, not a backroom.</h2>
          <p class="section-lead" style="margin-top:13px;">
            Every rig runs on 1 Gbps fiber with calibrated 240Hz panels, plus acoustic console bays, a 6-seat linked sim grid, streaming booth, and shake counter.
          </p>
          <ul class="teaser-list">
            <li>
              <span class="teaser-list-label">Competitive PC floor</span>
              <span class="teaser-list-val">24 RTX rigs · 240Hz IPS</span>
            </li>
            <li>
              <span class="teaser-list-label">Direct-drive sim grid</span>
              <span class="teaser-list-val">6 linked cockpits</span>
            </li>
            <li>
              <span class="teaser-list-label">Creator &amp; fuel support</span>
              <span class="teaser-list-val">Stream booth + shakes bar</span>
            </li>
          </ul>
          <div style="display:flex; flex-wrap:wrap; gap:13px;">
            <a href="/setup" class="btn btn-primary" data-link>Inspect exploded view</a>
            <a href="/book" class="btn btn-ghost" data-link>Reserve a zone</a>
          </div>
        </div>
      </div>
    </section>

    <!-- Scroll Section 3: Events (Circle Button) -->
    <section class="band controller-band" data-controller-section="events">
      <div class="shell">
        <div class="band-rail hud-frame interactive-surface">
          <div class="section-tag-row">
            <span class="section-glyph glyph-circle" aria-hidden="true"></span>
            <span>Circle // Tournaments &amp; LAN</span>
          </div>
          <h2 class="section-title--md" style="margin-top:13px;">${CONFIG.events.nextTournament.prizePool} on the line every Friday.</h2>
          <p class="section-lead" style="margin-top:13px;">
            ${CONFIG.events.nextTournament.dayLabel}. Plus late-night LAN rows, birthday squad takeovers, and Coimbatore college scrim blocks.
          </p>
          <ul class="teaser-list">
            <li>
              <span class="teaser-list-label">${CONFIG.events.nextTournament.title}</span>
              <span class="teaser-list-val">${CONFIG.events.nextTournament.prizePool} pool</span>
            </li>
            <li>
              <span class="teaser-list-label">Slots open this week</span>
              <span class="teaser-list-val">${CONFIG.events.nextTournament.slotsLeft} of ${CONFIG.events.nextTournament.slotsTotal} teams</span>
            </li>
            <li>
              <span class="teaser-list-label">Private group takeovers</span>
              <span class="teaser-list-val">LAN · Birthdays · Colleges</span>
            </li>
          </ul>
          <div style="display:flex; flex-wrap:wrap; gap:13px;">
            <a href="/events" class="btn btn-primary" data-link>Live countdown &amp; ladder</a>
            <a href="/book" class="btn btn-ghost" data-link>Book a squad</a>
          </div>
        </div>
      </div>
    </section>

    <!-- Scroll Section 4: Book (Big Cross Button) -->
    <section class="band controller-band" data-controller-section="book">
      <div class="shell">
        <div class="band-rail band-rail--right hud-frame hud-frame--active interactive-surface">
          <div class="section-tag-row">
            <span class="section-glyph glyph-cross" aria-hidden="true"></span>
            <span>Cross // Instant WhatsApp Desk</span>
          </div>
          <h2 class="section-title--md" style="margin-top:13px;">Skip the walk-in wait. Confirm on WhatsApp.</h2>
          <p class="section-lead" style="margin-top:13px;">
            ${CONFIG.location.address}. ${CONFIG.hours.summary}
          </p>
          <div style="display:flex; flex-wrap:wrap; gap:13px; margin-top:21px;">
            <a href="/book" class="btn btn-primary" data-link>Book your slot now</a>
            <a href="${CONFIG.location.directionsUrl}" class="btn btn-ghost" target="_blank" rel="noopener noreferrer">Open directions</a>
          </div>
        </div>
      </div>
    </section>

    <!-- Coimbatore Players Reviews Section -->
    <section class="band band--solid">
      <div class="shell">
        <div class="reviews-header-row">
          <div>
            <div class="section-tag-row">
              <span class="section-glyph glyph-reticle" aria-hidden="true"></span>
              <span>${CONFIG.location.city} Regulars</span>
            </div>
            <h2 class="section-title--md" style="margin-top:13px;">What players say after a session.</h2>
          </div>
          <div class="rating-readout" aria-label="Rated ${CONFIG.reviews.rating} out of 5 from ${CONFIG.reviews.count} players">
            <span class="rating-score">${CONFIG.reviews.rating}</span>
            <span class="mono muted" style="font-size:13px;">/ 5.0 · ${CONFIG.reviews.count} reviews</span>
          </div>
        </div>

        <div class="reviews-grid">
          ${CONFIG.reviews.items
            .map(
              (rev) => `
              <article class="review-cell">
                <p class="review-quote">"${rev.quote}"</p>
                <div class="review-author">
                  <span class="review-name">${rev.name}</span>
                  <span class="review-context">${rev.context}</span>
                </div>
              </article>
            `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;

  // Update live seat count gently every 60 seconds
  const intervalId = window.setInterval(() => {
    const next = getArenaLiveStatus();
    const textEl = document.getElementById('live-status-text');
    const dotEl = document.getElementById('live-status-dot');
    if (textEl) textEl.textContent = next.statusText;
    if (dotEl) dotEl.classList.toggle('is-closed', !next.isOpen);
  }, 60000);

  return () => {
    window.clearInterval(intervalId);
  };
}
