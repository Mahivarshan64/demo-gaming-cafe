import { CONFIG, getNextTournamentDate, buildWhatsAppUrl } from '../config.js';

export function renderEvents(root) {
  const t = CONFIG.events.nextTournament;
  const targetDate = getNextTournamentDate();
  const targetDisplay = targetDate.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });

  const registerWa = buildWhatsAppUrl(
    `Hi ${CONFIG.brand.shortName}! I want to register our squad for ${t.title} (${targetDisplay}, prize pool ${t.prizePool}).`
  );

  root.innerHTML = `
    <section class="page-hero" data-controller-section="events">
      <div class="shell">
        <div class="page-hero-copy">
          <div class="section-tag-row">
            <span class="section-glyph glyph-circle glyph-active" aria-hidden="true"></span>
            <span>Events and finals</span>
          </div>
          <h1 class="section-title" style="margin-top:13px;">${t.title}</h1>
          <p class="section-lead" style="margin-top:13px;">
            ${t.subtitle}. ${t.dayLabel}.
          </p>
        </div>
      </div>
    </section>

    <!-- Live Tournament Countdown -->
    <section class="band band--solid">
      <div class="shell split-golden">
        <div class="hud-frame hud-frame--active interactive-surface">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <span class="mono accent-text" style="font-size:12px;">NEXT CHECK-IN · ${targetDisplay.toUpperCase()}</span>
            <span class="mono" style="font-size:12px;">${t.slotsLeft} / ${t.slotsTotal} SLOTS LEFT</span>
          </div>

          <div class="countdown-grid" aria-live="off" aria-label="Countdown to next tournament">
            <div class="countdown-unit">
              <span id="cd-days" class="countdown-val">00</span>
              <span class="countdown-lbl">Days</span>
            </div>
            <div class="countdown-unit">
              <span id="cd-hours" class="countdown-val">00</span>
              <span class="countdown-lbl">Hours</span>
            </div>
            <div class="countdown-unit">
              <span id="cd-mins" class="countdown-val">00</span>
              <span class="countdown-lbl">Minutes</span>
            </div>
            <div class="countdown-unit">
              <span id="cd-secs" class="countdown-val">00</span>
              <span class="countdown-lbl">Seconds</span>
            </div>
          </div>

          <p class="muted" style="font-size:15px;">${t.format}</p>
          <p class="mono" style="font-size:13px; margin-top:8px; color:var(--c-ice);">Entry: ${t.entryFee}</p>

          <div style="display:flex; flex-wrap:wrap; gap:13px; margin-top:21px;">
            <a href="${registerWa}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">
              <span class="nav-glyph glyph-cross" aria-hidden="true"></span>
              <span>Register squad on WhatsApp</span>
            </a>
            <a href="/book#alerts" class="btn btn-ghost" data-link>Get Friday WhatsApp alerts</a>
          </div>
        </div>

        <aside class="hud-frame interactive-surface" style="display:flex; flex-direction:column; justify-content:space-between; gap:21px;">
          <div>
            <span class="mono muted" style="font-size:12px;">WEEKLY PRIZE POOL</span>
            <div style="font-family:var(--font-display); font-size:var(--t-h1); color:var(--c-accent); line-height:1; margin-top:8px;">${t.prizePool}</div>
            <p class="muted" style="margin-top:13px; font-size:15px;">
              Paid directly via UPI right after the final map. Bring your own mouse and headset if preferred, or use our arena peripherals.
            </p>
          </div>
          <ul class="teaser-list" style="margin:0;">
            <li><span class="teaser-list-label">1st place</span><span class="teaser-list-val">₹6,000 + Trophy tag</span></li>
            <li><span class="teaser-list-label">2nd place</span><span class="teaser-list-val">₹2,500</span></li>
            <li><span class="teaser-list-label">3rd place</span><span class="teaser-list-val">₹1,500</span></li>
          </ul>
        </aside>
      </div>
    </section>

    <!-- Reserved Floating Zone -->
    <div class="floating-zone">
      <div class="shell" data-floating-zone="friday-finals,lan-squad,world-circuit"></div>
    </div>

    <!-- Past Winners Sample Leaderboard -->
    <section class="band band--carbon">
      <div class="shell">
        <div class="section-head">
          <span class="mono muted" style="font-size:12px;">RECENT RESULTS // SAMPLE LADDER</span>
          <h2 class="section-title--md">Past Friday winners</h2>
        </div>

        <div class="hud-table-wrap">
          <table class="hud-table">
            <thead>
              <tr>
                <th scope="col">Rank</th>
                <th scope="col">Squad / player</th>
                <th scope="col" class="col-hide-sm">Discipline</th>
                <th scope="col">Score / time</th>
                <th scope="col">Payout</th>
              </tr>
            </thead>
            <tbody>
              ${CONFIG.events.leaderboard
                .map(
                  (row) => `
                  <tr>
                    <td class="col-num accent-text">${row.rank}</td>
                    <td><strong style="font-family:var(--font-display); font-weight:500;">${row.squad}</strong></td>
                    <td class="muted col-hide-sm">${row.discipline}</td>
                    <td class="col-num">${row.points}</td>
                    <td class="col-num">${row.prize}</td>
                  </tr>
                `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- LAN Nights, Birthdays & College Bookings -->
    <section class="band band--solid">
      <div class="shell">
        <div class="section-head">
          <span class="mono muted" style="font-size:12px;">PRIVATE ARENA BLOCKS</span>
          <h2 class="section-title--md">LAN nights, birthdays, and college teams</h2>
        </div>

        <div class="event-formats">
          ${CONFIG.events.bookings
            .map((b) => {
              const wa = buildWhatsAppUrl(
                `Hi ${CONFIG.brand.shortName}! I'd like details and availability for: ${b.title} (${b.tag}).`
              );
              return `
                <article class="hud-frame interactive-surface" style="display:flex; flex-direction:column; justify-content:space-between; gap:21px;">
                  <div>
                    <span class="mono accent-text" style="font-size:12px;">${b.tag.toUpperCase()}</span>
                    <h3 style="font-size:var(--t-h3); margin-top:8px;">${b.title}</h3>
                    <p class="muted" style="margin-top:13px; font-size:15px;">${b.summary}</p>
                  </div>
                  <a href="${wa}" class="btn btn-ghost" target="_blank" rel="noopener noreferrer">${b.cta}</a>
                </article>
              `;
            })
            .join('')}
        </div>
      </div>
    </section>
  `;

  function updateCountdown() {
    const diff = Math.max(0, targetDate.getTime() - Date.now());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    const dEl = document.getElementById('cd-days');
    const hEl = document.getElementById('cd-hours');
    const mEl = document.getElementById('cd-mins');
    const sEl = document.getElementById('cd-secs');
    if (dEl) dEl.textContent = String(days).padStart(2, '0');
    if (hEl) hEl.textContent = String(hours).padStart(2, '0');
    if (mEl) mEl.textContent = String(mins).padStart(2, '0');
    if (sEl) sEl.textContent = String(secs).padStart(2, '0');
  }

  updateCountdown();
  const timerId = window.setInterval(updateCountdown, 1000);

  return () => {
    window.clearInterval(timerId);
  };
}
