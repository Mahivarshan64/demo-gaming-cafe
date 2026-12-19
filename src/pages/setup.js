import { CONFIG, buildWhatsAppUrl } from '../config.js';

export function renderSetup(root) {
  const zoneImages = {
    pc: CONFIG.images.find((i) => i.id === 'pc-zone'),
    console: CONFIG.images.find((i) => i.id === 'console-bay'),
    vr: CONFIG.images.find((i) => i.id === 'vr-pod'),
    racing: CONFIG.images.find((i) => i.id === 'racing-rig'),
    'stream-booth': CONFIG.images.find((i) => i.id === 'stream-booth'),
    'fuel-bar': CONFIG.images.find((i) => i.id === 'snack-counter')
  };

  root.innerHTML = `
    <section class="page-hero" data-controller-section="setup">
      <div class="shell">
        <div class="page-hero-copy">
          <div class="section-tag-row">
            <span class="section-glyph glyph-square glyph-active" aria-hidden="true"></span>
            <span>Arena setup</span>
          </div>
          <h1 class="section-title" style="margin-top:13px;">Built for 240Hz precision.</h1>
          <p class="section-lead" style="margin-top:13px;">
            Scroll to pull the controller apart into our five arena layers, then inspect every station inside ${CONFIG.brand.name}, ${CONFIG.location.area}.
          </p>
        </div>
      </div>
    </section>

    <!-- Exploded 3D Controller Scroll Stage -->
    <section class="band band--flush explode-track" data-explode-track aria-label="Exploded hardware inspection">
      <div class="shell">
        <div class="explode-sticky">
          <div class="explode-hud-bar" style="pointer-events:auto;">
            <span class="mono" style="font-size:12px; color:var(--c-chrome);">Layer separation</span>
            <div class="explode-progress-track" aria-hidden="true">
              <div class="explode-progress-fill"></div>
            </div>
            <button type="button" class="tilt-inline-link" data-replay-explode style="font-size:12px; color:var(--c-accent); border-color:var(--c-accent);">Replay</button>
          </div>
          <p class="mono muted" style="font-size:13px; max-width:46ch;">
            Shell, touchpad, buttons, core, and sticks separate automatically as you scroll, then snap back into lock.
          </p>
        </div>
      </div>
    </section>

    <!-- Reserved Floating Zone -->
    <div class="floating-zone">
      <div class="shell" data-floating-zone="lounge-interior,hardware-macro,stream-booth"></div>
    </div>

    <!-- Full Arena Zones -->
    <section class="band band--solid">
      <div class="shell">
        <div class="section-head">
          <div class="section-tag-row">
            <span class="section-glyph glyph-square glyph-active" aria-hidden="true"></span>
            <span>Zone Specifications</span>
          </div>
          <h2 class="section-title--md">Four playable zones, one broadcast booth, and a fuel counter.</h2>
        </div>

        <div class="zone-rows">
          ${CONFIG.devices
            .map((dev, idx) => {
              const img = zoneImages[dev.id] || CONFIG.images[0];
              const waHref = buildWhatsAppUrl(
                `Hi ${CONFIG.brand.shortName}! I want to book the ${dev.name} zone in ${CONFIG.location.area}.`
              );
              return `
                <article class="zone-row hud-frame">
                  <figure class="zone-figure" style="margin:0;">
                    <picture>
                      <source srcset="${img.src}" type="image/webp" />
                      <img src="${img.fallback}" width="${img.width}" height="${img.height}" alt="${img.alt}" loading="lazy" decoding="async" />
                    </picture>
                    <figcaption class="holo-label">${img.label}</figcaption>
                  </figure>
                  <div style="display:flex; flex-direction:column; gap:13px;">
                    <div style="display:flex; justify-content:space-between; align-items:baseline; gap:13px; flex-wrap:wrap;">
                      <span class="mono muted" style="font-size:12px;">Zone 0${idx + 1} · ${dev.count} ${dev.unitLabel}</span>
                      <span class="mono accent-text" style="font-size:15px;">${dev.rateLabel}</span>
                    </div>
                    <h3 style="font-size:var(--t-h3);">${dev.name}</h3>
                    <p class="muted">${dev.summary}</p>
                    <p class="mono" style="font-size:13px; color:var(--c-ice); padding-top:8px; border-top:1px solid var(--line-subtle);">${dev.specs}</p>
                    <div style="display:flex; flex-wrap:wrap; gap:13px; margin-top:8px;">
                      <a href="/book?device=${dev.id}" class="btn btn-primary" data-link>Book ${dev.shortName}</a>
                      <a href="${waHref}" class="btn btn-ghost" target="_blank" rel="noopener noreferrer">Quick WhatsApp</a>
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}

          ${CONFIG.extras
            .map((extra, idx) => {
              const img = zoneImages[extra.id] || CONFIG.images[0];
              return `
                <article class="zone-row hud-frame">
                  <figure class="zone-figure" style="margin:0;">
                    <picture>
                      <source srcset="${img.src}" type="image/webp" />
                      <img src="${img.fallback}" width="${img.width}" height="${img.height}" alt="${img.alt}" loading="lazy" decoding="async" />
                    </picture>
                    <figcaption class="holo-label">${img.label}</figcaption>
                  </figure>
                  <div style="display:flex; flex-direction:column; gap:13px;">
                    <span class="mono muted" style="font-size:12px;">Support 0${idx + 1} · ${extra.metric}</span>
                    <h3 style="font-size:var(--t-h3);">${extra.name}</h3>
                    <p class="muted">${extra.detail}</p>
                    <p class="mono" style="font-size:13px; color:var(--c-ice); padding-top:8px; border-top:1px solid var(--line-subtle);">${extra.specs}</p>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      </div>
    </section>

    <section class="band band--carbon">
      <div class="shell split-golden" style="align-items:center;">
        <div>
          <h2 class="section-title--md">Ready to lock your rig?</h2>
          <p class="section-lead" style="margin-top:13px;">Check live pricing in the slot finder or drop straight into WhatsApp booking.</p>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:13px;">
          <a href="/book" class="btn btn-primary" data-link>Book a slot</a>
          <a href="/rates" class="btn btn-ghost" data-link>See rates &amp; packs</a>
        </div>
      </div>
    </section>
  `;
}
