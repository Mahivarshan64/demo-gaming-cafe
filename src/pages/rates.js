import { CONFIG, buildWhatsAppUrl } from '../config.js';

export function calculateSlotQuote(deviceId, units, players) {
  const dev = CONFIG.devices.find((d) => d.id === deviceId) || CONFIG.devices[0];
  const safeUnits = Math.max(dev.minUnits, Math.min(dev.maxUnits, Number(units) || 1));
  const safePlayers = Math.max(1, Math.min(dev.maxPlayers, Number(players) || 1));

  let perSeatCost = 0;
  let savings = 0;
  let durationText = '';

  if (dev.id === 'pc') {
    const packs = Math.floor(safeUnits / 5);
    const rem = safeUnits % 5;
    perSeatCost = packs * dev.fiveHourPack + rem * dev.hourlyRate;
    const raw = safeUnits * dev.hourlyRate;
    savings = Math.max(0, (raw - perSeatCost) * safePlayers);
    durationText = `${safeUnits} ${safeUnits === 1 ? 'hour' : 'hours'}`;
  } else if (dev.billingUnit === 'hour') {
    perSeatCost = safeUnits * dev.hourlyRate;
    durationText = `${safeUnits} ${safeUnits === 1 ? 'hour' : 'hours'}`;
  } else {
    perSeatCost = safeUnits * dev.sessionRate;
    const totalMins = safeUnits * dev.sessionMinutes;
    durationText = `${totalMins} minutes (${safeUnits} ${safeUnits === 1 ? 'session' : 'sessions'})`;
  }

  const total = dev.perPlayer ? perSeatCost * safePlayers : perSeatCost;
  return { dev, safeUnits, safePlayers, perSeatCost, total, savings, durationText };
}

function getTodayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function renderRates(root) {
  const today = getTodayISO();

  root.innerHTML = `
    <section class="page-hero" data-controller-section="rates">
      <div class="shell">
        <div class="page-hero-copy">
          <div class="section-tag-row">
            <span class="section-glyph glyph-triangle glyph-active" aria-hidden="true"></span>
            <span>Rates and passes</span>
          </div>
          <h1 class="section-title" style="margin-top:13px;">Rates &amp; slot finder</h1>
          <p class="section-lead" style="margin-top:13px;">
            Transparent INR pricing at ${CONFIG.brand.name}, ${CONFIG.location.area}. Calculate your exact squad total below and book directly on WhatsApp.
          </p>
        </div>
      </div>
    </section>

    <!-- HUD Price Board -->
    <section class="band band--solid">
      <div class="shell">
        <div class="section-head">
          <h2 class="section-title--md">Hourly &amp; session board</h2>
        </div>

        <div class="hud-table-wrap">
          <table class="hud-table">
            <thead>
              <tr>
                <th scope="col">Zone</th>
                <th scope="col" class="col-hide-sm">Capacity</th>
                <th scope="col">Standard rate</th>
                <th scope="col" class="col-hide-sm">Pack / detail</th>
              </tr>
            </thead>
            <tbody>
              ${CONFIG.devices
                .map(
                  (d) => `
                  <tr>
                    <td>
                      <strong style="font-family:var(--font-display); font-weight:500;">${d.name}</strong>
                      <div class="muted" style="font-size:13px; margin-top:3px;">${d.specs}</div>
                    </td>
                    <td class="col-num col-hide-sm">${d.count} ${d.unitLabel}</td>
                    <td class="col-price">${d.rateLabel}</td>
                    <td class="col-num muted col-hide-sm">${d.packLabel}</td>
                  </tr>
                `
                )
                .join('')}
            </tbody>
          </table>
        </div>

        <div class="night-pass-bar">
          <div>
            <span class="mono accent-text" style="font-size:12px;">WEEKEND LATE SHIFT · ${CONFIG.nightPass.schedule.toUpperCase()}</span>
            <h3 style="font-size:var(--t-h3); margin-top:5px;">${CONFIG.nightPass.name}</h3>
            <p class="muted" style="margin-top:5px;">${CONFIG.nightPass.note}</p>
          </div>
          <div style="display:flex; align-items:center; gap:21px; flex-wrap:wrap;">
            <span class="mono" style="font-size:var(--t-h2); color:var(--c-ice);">₹${CONFIG.nightPass.price}</span>
            <a
              href="${buildWhatsAppUrl(`Hi ${CONFIG.brand.shortName}! I want to reserve the ${CONFIG.nightPass.name} (₹${CONFIG.nightPass.price}, ${CONFIG.nightPass.schedule}).`)}"
              class="btn btn-primary"
              target="_blank"
              rel="noopener noreferrer"
            >Book night pass</a>
          </div>
        </div>
      </div>
    </section>

    <!-- Reserved Floating Zone -->
    <div class="floating-zone">
      <div class="shell" data-floating-zone="pc-zone,world-circuit,hardware-macro"></div>
    </div>

    <!-- Live Slot Finder -->
    <section class="band band--carbon" id="slot-finder">
      <div class="shell">
        <div class="section-head">
          <div class="section-tag-row">
            <span class="section-glyph glyph-triangle glyph-active" aria-hidden="true"></span>
            <span>Live Calculator</span>
          </div>
          <h2 class="section-title--md">Slot finder</h2>
          <p class="section-lead">Pick your zone, date, time, duration, and squad size. Five-hour PC pack discounts apply automatically.</p>
        </div>

        <div class="split-golden">
          <form id="slot-finder-form" class="hud-frame hud-form interactive-surface" novalidate>
            <fieldset style="border:0; padding:0; margin:0;">
              <legend class="mono muted" style="font-size:12px; letter-spacing:0.06em; text-transform:uppercase; margin-bottom:8px;">Device type</legend>
              <div class="device-radio-group">
                ${CONFIG.devices
                  .map(
                    (d, idx) => `
                    <label class="device-choice">
                      <input type="radio" name="device" value="${d.id}" ${idx === 0 ? 'checked' : ''} />
                      <span>
                        <strong style="font-size:14px;">${d.shortName}</strong>
                        <small class="mono muted" style="font-size:11px;">${d.rateLabel}</small>
                      </span>
                    </label>
                  `
                  )
                  .join('')}
              </div>
            </fieldset>

            <div class="form-grid-2">
              <div class="field">
                <label for="sf-date">Date</label>
                <input id="sf-date" name="date" type="date" value="${today}" min="${today}" required />
              </div>

              <div class="field">
                <label for="sf-time">Start time</label>
                <select id="sf-time" name="time">
                  <option value="11:00">11:00</option>
                  <option value="12:00">12:00</option>
                  <option value="13:00">13:00</option>
                  <option value="14:00">14:00</option>
                  <option value="15:00">15:00</option>
                  <option value="16:00">16:00</option>
                  <option value="17:00" selected>17:00</option>
                  <option value="18:00">18:00</option>
                  <option value="19:00">19:00</option>
                  <option value="20:00">20:00</option>
                  <option value="21:00">21:00</option>
                  <option value="22:00">22:00 (Fri/Sat late)</option>
                </select>
              </div>

              <div class="field">
                <label for="sf-units" id="sf-units-label">Hours</label>
                <input id="sf-units" name="units" type="number" min="1" max="8" value="2" required />
              </div>

              <div class="field">
                <label for="sf-players">Players</label>
                <input id="sf-players" name="players" type="number" min="1" max="10" value="2" required />
              </div>
            </div>
          </form>

          <aside class="hud-frame hud-frame--active quote-panel interactive-surface" aria-live="polite">
            <div>
              <span class="mono muted" style="font-size:12px;">ESTIMATED TOTAL (INR)</span>
              <div id="sf-total" class="quote-total" style="margin-top:8px;">₹320</div>
              <p id="sf-savings" class="mono accent-text" style="font-size:12px; margin-top:8px; min-height:18px;"></p>

              <ul class="quote-breakdown" style="margin-top:21px;">
                <li><span class="muted">Zone</span><span id="sf-out-device">Gaming PC</span></li>
                <li><span class="muted">Schedule</span><span id="sf-out-when">${today} · 17:00</span></li>
                <li><span class="muted">Duration</span><span id="sf-out-dur">2 hours</span></li>
                <li><span class="muted">Squad</span><span id="sf-out-players">2 players</span></li>
              </ul>
            </div>

            <div style="display:grid; gap:13px;">
              <a id="sf-wa-btn" href="#" class="btn btn-primary" target="_blank" rel="noopener noreferrer">
                <span class="nav-glyph glyph-cross" aria-hidden="true"></span>
                <span>Book on WhatsApp</span>
              </a>
              <a id="sf-book-link" href="/book" class="btn btn-ghost" data-link>Add player name &amp; notes</a>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <!-- Memberships -->
    <section class="band band--solid">
      <div class="shell">
        <div class="section-head">
          <span class="mono muted" style="font-size:12px;">PRIORITY ACCESS · MEMBERS SKIP THE QUEUE</span>
          <h2 class="section-title--md">Prepaid hour memberships</h2>
        </div>

        <div class="tier-strip">
          ${CONFIG.memberships
            .map((m) => {
              const waHref = buildWhatsAppUrl(
                `Hi ${CONFIG.brand.shortName}! I want to activate the ${m.tier} Membership (${m.hours} hours for ₹${m.price.toLocaleString('en-IN')}).`
              );
              return `
                <article class="hud-frame ${m.featured ? 'hud-frame--active' : ''} interactive-surface" style="display:flex; flex-direction:column; justify-content:space-between; gap:21px;">
                  <div>
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                      <span class="mono" style="font-size:12px; color:${m.featured ? 'var(--c-accent)' : 'var(--c-chrome)'};">${m.tier.toUpperCase()} PASS</span>
                      <span class="mono muted" style="font-size:12px;">₹${m.effectiveHourly}/hr avg</span>
                    </div>
                    <div class="tier-price">₹${m.price.toLocaleString('en-IN')}</div>
                    <p style="font-family:var(--font-display); font-size:var(--t-h3);">${m.hours} hours</p>
                    <p class="muted" style="font-size:15px; margin-top:13px;">${m.perks}</p>
                  </div>
                  <a href="${waHref}" class="btn ${m.featured ? 'btn-primary' : 'btn-ghost'}" target="_blank" rel="noopener noreferrer">Activate ${m.tier} on WhatsApp</a>
                </article>
              `;
            })
            .join('')}
        </div>
      </div>
    </section>
  `;

  const form = document.getElementById('slot-finder-form');
  const unitsInput = document.getElementById('sf-units');
  const unitsLabel = document.getElementById('sf-units-label');
  const playersInput = document.getElementById('sf-players');
  const dateInput = document.getElementById('sf-date');
  const timeInput = document.getElementById('sf-time');

  function syncQuote() {
    const checked = form.querySelector('input[name="device"]:checked');
    const deviceId = checked ? checked.value : 'pc';
    const dev = CONFIG.devices.find((d) => d.id === deviceId) || CONFIG.devices[0];

    unitsInput.min = String(dev.minUnits);
    unitsInput.max = String(dev.maxUnits);
    playersInput.max = String(dev.maxPlayers);

    if (Number(playersInput.value) > dev.maxPlayers) {
      playersInput.value = String(dev.maxPlayers);
    }
    if (Number(unitsInput.value) > dev.maxUnits) {
      unitsInput.value = String(dev.maxUnits);
    }

    unitsLabel.textContent =
      dev.billingUnit === 'hour'
        ? 'Hours'
        : `Sessions (${dev.sessionMinutes} min each)`;

    const q = calculateSlotQuote(deviceId, unitsInput.value, playersInput.value);
    const dateVal = dateInput.value || today;
    const timeVal = timeInput.value || '17:00';

    document.getElementById('sf-total').textContent = `₹${q.total.toLocaleString('en-IN')}`;
    document.getElementById('sf-savings').textContent =
      q.savings > 0
        ? `5-hour pack applied: you save ₹${q.savings.toLocaleString('en-IN')}`
        : dev.id === 'console'
          ? 'Flat bay rate covers up to 4 players'
          : '';

    document.getElementById('sf-out-device').textContent = q.dev.name;
    document.getElementById('sf-out-when').textContent = `${dateVal} · ${timeVal}`;
    document.getElementById('sf-out-dur').textContent = q.durationText;
    document.getElementById('sf-out-players').textContent = `${q.safePlayers} ${q.safePlayers === 1 ? 'player' : 'players'}`;

    const message = [
      `Hi ${CONFIG.brand.name}, I'd like to book a slot:`,
      `Zone: ${q.dev.name}`,
      `Date: ${dateVal}`,
      `Start time: ${timeVal}`,
      `Duration: ${q.durationText}`,
      `Players: ${q.safePlayers}`,
      `Estimated total: ₹${q.total.toLocaleString('en-IN')}`
    ].join('\n');

    document.getElementById('sf-wa-btn').href = buildWhatsAppUrl(message);
    document.getElementById('sf-book-link').href =
      `/book?device=${q.dev.id}&date=${encodeURIComponent(dateVal)}&time=${encodeURIComponent(timeVal)}&units=${q.safeUnits}&players=${q.safePlayers}`;
  }

  form.addEventListener('input', syncQuote);
  form.addEventListener('change', syncQuote);
  syncQuote();
}
