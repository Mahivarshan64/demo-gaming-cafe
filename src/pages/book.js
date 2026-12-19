import { CONFIG, buildWhatsAppUrl } from '../config.js';
import { calculateSlotQuote } from './rates.js';

function getTodayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function renderBook(root, { searchParams }) {
  const today = getTodayISO();
  const initialDevice = searchParams?.get('device') || 'pc';
  const initialDate = searchParams?.get('date') || today;
  const initialTime = searchParams?.get('time') || '18:00';
  const initialUnits = searchParams?.get('units') || '2';
  const initialPlayers = searchParams?.get('players') || '2';

  root.innerHTML = `
    <section class="page-hero" data-controller-section="book">
      <div class="shell">
        <div class="page-hero-copy">
          <div class="section-tag-row">
            <span class="section-glyph glyph-cross glyph-active" aria-hidden="true"></span>
            <span>Book a slot</span>
          </div>
          <h1 class="section-title" style="margin-top:13px;">Book your slot</h1>
          <p class="section-lead" style="margin-top:13px;">
            Fill in your session details below. One tap opens WhatsApp with your formatted booking ready to send to ${CONFIG.brand.shortName}.
          </p>
        </div>
      </div>
    </section>

    <section class="band band--solid">
      <div class="shell split-golden">
        <!-- Main Booking Form -->
        <form id="booking-form" class="hud-frame hud-frame--active hud-form interactive-surface">
          <div class="field">
            <label for="bk-name">Your name</label>
            <input id="bk-name" name="name" type="text" placeholder="e.g. Karthik" autocomplete="name" required />
          </div>

          <div class="form-grid-2">
            <div class="field">
              <label for="bk-device">Zone / device</label>
              <select id="bk-device" name="device">
                ${CONFIG.devices
                  .map(
                    (d) =>
                      `<option value="${d.id}" ${d.id === initialDevice ? 'selected' : ''}>${d.name} (${d.rateLabel})</option>`
                  )
                  .join('')}
              </select>
            </div>

            <div class="field">
              <label for="bk-date">Date</label>
              <input id="bk-date" name="date" type="date" value="${initialDate}" min="${today}" required />
            </div>

            <div class="field">
              <label for="bk-time">Start time</label>
              <select id="bk-time" name="time">
                ${['11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00']
                  .map((slot) => `<option value="${slot}" ${slot === initialTime ? 'selected' : ''}>${slot}</option>`)
                  .join('')}
              </select>
            </div>

            <div class="field">
              <label for="bk-units" id="bk-units-label">Hours</label>
              <input id="bk-units" name="units" type="number" min="1" max="8" value="${initialUnits}" required />
            </div>

            <div class="field">
              <label for="bk-players">Players</label>
              <input id="bk-players" name="players" type="number" min="1" max="10" value="${initialPlayers}" required />
            </div>

            <div class="field" style="justify-content:flex-end;">
              <span class="mono muted" style="font-size:12px;">LIVE ESTIMATE</span>
              <div id="bk-estimate" class="mono accent-text" style="font-size:27.5px; line-height:1.2;">₹320</div>
            </div>
          </div>

          <div style="display:flex; flex-wrap:wrap; gap:13px; padding-top:8px;">
            <button type="submit" class="btn btn-primary">
              <span class="nav-glyph glyph-cross" aria-hidden="true"></span>
              <span>Open booking in WhatsApp</span>
            </button>
            <a href="${CONFIG.contact.phoneHref}" class="btn btn-ghost">Call desk directly</a>
          </div>

          <div id="bk-fallback" class="alert-feedback" hidden></div>
        </form>

        <!-- Tournament Alerts WhatsApp Opt-in + Arena Desk Info -->
        <div id="alerts" style="display:grid; gap:21px; align-content:start;">
          <form id="alerts-form" class="hud-frame hud-form interactive-surface">
            <div>
              <span class="mono accent-text" style="font-size:12px;">WEEKLY FRIDAY DROPS</span>
              <h2 style="font-size:var(--t-h3); margin-top:5px;">Get tournament alerts on WhatsApp</h2>
              <p class="muted" style="font-size:14px; margin-top:8px;">
                One message every Thursday with the Friday ${CONFIG.events.nextTournament.prizePool} bracket link and remaining slots. No spam.
              </p>
            </div>

            <div class="field">
              <label for="al-phone">WhatsApp number</label>
              <input id="al-phone" name="phone" type="tel" inputmode="numeric" placeholder="98765 43210" required />
            </div>

            <div class="field">
              <label for="al-interest">Preferred game mode</label>
              <select id="al-interest" name="interest">
                <option value="5v5 PC Bracket">5v5 PC Bracket</option>
                <option value="Sim-Racing Sprint">Sim-Racing Sprint</option>
                <option value="Console 2v2">Console 2v2</option>
                <option value="Late Night LAN">Late Night LAN</option>
              </select>
            </div>

            <button type="submit" class="btn">Join alert list</button>
            <div id="al-feedback" class="alert-feedback" role="status" aria-live="polite" hidden></div>
          </form>

          <div class="hud-frame interactive-surface">
            <dl class="info-dl">
              <div>
                <dt>Address</dt>
                <dd>${CONFIG.location.address}</dd>
                <dd class="muted" style="font-size:14px; margin-top:3px;">${CONFIG.location.landmark}</dd>
              </div>
              <div>
                <dt>Opening hours</dt>
                ${CONFIG.hours.rows
                  .map((r) => `<dd class="mono" style="font-size:14px;">${r.days}: ${r.time}</dd>`)
                  .join('')}
              </div>
              <div>
                <dt>Parking</dt>
                <dd style="font-size:15px;">${CONFIG.location.parking}</dd>
              </div>
            </dl>
            <div style="display:flex; flex-wrap:wrap; gap:13px; margin-top:21px;">
              <a href="${CONFIG.location.directionsUrl}" class="btn btn-ghost" target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Reserved Floating Zone -->
    <div class="floating-zone">
      <div class="shell" data-floating-zone="controller-hands,snack-counter,world-megacity"></div>
    </div>

    <!-- Map Section -->
    <section class="band band--carbon">
      <div class="shell">
        <div class="section-head">
          <span class="mono muted" style="font-size:12px;">${CONFIG.location.area.toUpperCase()}, ${CONFIG.location.city.toUpperCase()}</span>
          <h2 class="section-title--md">Find the arena</h2>
        </div>
        <iframe
          class="map-frame"
          title="${CONFIG.brand.name} location map in ${CONFIG.location.area}, ${CONFIG.location.city}"
          src="${CONFIG.location.mapEmbedUrl}"
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
        ></iframe>
      </div>
    </section>
  `;

  const bookForm = document.getElementById('booking-form');
  const devSelect = document.getElementById('bk-device');
  const unitsInput = document.getElementById('bk-units');
  const unitsLabel = document.getElementById('bk-units-label');
  const playersInput = document.getElementById('bk-players');
  const estEl = document.getElementById('bk-estimate');
  const bkFallback = document.getElementById('bk-fallback');

  function syncEstimate() {
    const dev = CONFIG.devices.find((d) => d.id === devSelect.value) || CONFIG.devices[0];
    unitsInput.min = String(dev.minUnits);
    unitsInput.max = String(dev.maxUnits);
    playersInput.max = String(dev.maxPlayers);
    unitsLabel.textContent =
      dev.billingUnit === 'hour' ? 'Hours' : `Sessions (${dev.sessionMinutes} min each)`;

    const q = calculateSlotQuote(dev.id, unitsInput.value, playersInput.value);
    estEl.textContent = `₹${q.total.toLocaleString('en-IN')}`;
    return q;
  }

  bookForm.addEventListener('input', syncEstimate);
  bookForm.addEventListener('change', syncEstimate);
  syncEstimate();

  bookForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = (document.getElementById('bk-name').value || '').trim();
    if (!name) {
      document.getElementById('bk-name').focus();
      return;
    }

    const q = syncEstimate();
    const dateVal = document.getElementById('bk-date').value || today;
    const timeVal = document.getElementById('bk-time').value || '18:00';

    const message = [
      `Hi ${CONFIG.brand.name}! Booking request:`,
      `Name: ${name}`,
      `Zone: ${q.dev.name}`,
      `Date: ${dateVal}`,
      `Start time: ${timeVal}`,
      `Duration: ${q.durationText}`,
      `Players: ${q.safePlayers}`,
      `Estimated total: ₹${q.total.toLocaleString('en-IN')}`
    ].join('\n');

    const waUrl = buildWhatsAppUrl(message);
    window.open(waUrl, '_blank', 'noopener,noreferrer');

    bkFallback.hidden = false;
    bkFallback.innerHTML = `WhatsApp booking prepared for ${name} (₹${q.total.toLocaleString('en-IN')}). <a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline; color:var(--c-accent);">Tap here if WhatsApp did not open</a>.`;
  });

  // Tournament Alerts Sign-up (Front-end only + documented n8n / WhatsApp API hook)
  const alertsForm = document.getElementById('alerts-form');
  const alFeedback = document.getElementById('al-feedback');

  alertsForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const phoneRaw = (document.getElementById('al-phone').value || '').trim();
    const interest = document.getElementById('al-interest').value;
    const digits = phoneRaw.replace(/[^\d]/g, '');

    if (digits.length < 10) {
      alFeedback.hidden = false;
      alFeedback.textContent = 'Please enter a valid 10-digit WhatsApp number.';
      document.getElementById('al-phone').focus();
      return;
    }

    const payload = {
      source: CONFIG.brand.shortName,
      phone: digits,
      interest,
      subscribedAt: new Date().toISOString()
    };

    /*
     * =========================================================================
     * AUTOMATION HOOK (n8n / WhatsApp Business Cloud API)
     * Replace the placeholder URL below with the client's n8n webhook or
     * WhatsApp opt-in endpoint to store subscribers and trigger Thursday drops:
     *
     * await fetch('https://n8n.client-domain.example/webhook/tournament-alerts', {
     *   method: 'POST',
     *   headers: { 'Content-Type': 'application/json' },
     *   body: JSON.stringify(payload)
     * });
     * =========================================================================
     */
    void payload;

    alFeedback.hidden = false;
    alFeedback.textContent = `Confirmed for ${phoneRaw} (${interest}). Demo mode active: connect the webhook in src/pages/book.js to automate Thursday WhatsApp drops.`;
    alertsForm.reset();
  });
}
