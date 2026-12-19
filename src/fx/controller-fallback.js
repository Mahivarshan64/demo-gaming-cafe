import { CONFIG } from '../config.js';

/**
 * Generates an architectural pre-rendered SVG illustration of our original
 * NOCLIP controller for prefers-reduced-motion or low-end phone fallback.
 * Highlights the active face button in Signal orange per section.
 */
export function renderControllerFallbackSvg(activeButton = 'none', explodeAmount = 0) {
  const accent = CONFIG.theme.accent || '#FF5B1F';
  const carbon = CONFIG.theme.carbon || '#22262E';
  const chrome = CONFIG.theme.chrome || '#A9B1BD';
  const ice = CONFIG.theme.ice || '#E8EEF7';

  const isTri = activeButton === 'triangle';
  const isSq = activeButton === 'square';
  const isCir = activeButton === 'circle';
  const isCross = activeButton === 'cross';

  const shift = Math.round(explodeAmount * 28);

  return `
    <svg viewBox="0 0 640 400" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="NOCLIP game controller schematic">
      <!-- Subtle HUD crosshair backdrop -->
      <line x1="40" y1="200" x2="600" y2="200" stroke="${chrome}" stroke-opacity="0.14" stroke-dasharray="4 6"/>
      <line x1="320" y1="36" x2="320" y2="364" stroke="${chrome}" stroke-opacity="0.14" stroke-dasharray="4 6"/>

      <!-- Exploded Core (visible when explodeAmount > 0.1) -->
      <g opacity="${(0.18 + explodeAmount * 0.82).toFixed(2)}">
        <polygon points="320,162 356,184 356,220 320,242 284,220 284,184" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-width="1.5"/>
        <circle cx="320" cy="202" r="14" fill="${accent}"/>
      </g>

      <!-- Main Chamfered Carbon Shell -->
      <g transform="translate(0, ${-shift})">
        <!-- Triggers -->
        <path d="M168 92 L226 84 L236 106 L160 112 Z" fill="#1B1E25" stroke="${chrome}" stroke-width="1.5"/>
        <path d="M472 92 L414 84 L404 106 L480 112 Z" fill="#1B1E25" stroke="${chrome}" stroke-width="1.5"/>

        <!-- Body Silhouette (Original geometric chamfered grip form) -->
        <path d="M168 112 L472 112 L528 168 L544 276 L500 318 L438 292 L398 250 L242 250 L202 292 L140 318 L96 276 L112 168 Z"
              fill="${carbon}" stroke="${chrome}" stroke-width="2"/>
        <!-- Inner Machined Plate -->
        <path d="M196 126 L444 126 L478 166 L458 228 L182 228 L162 166 Z"
              fill="#181B21" stroke="${chrome}" stroke-opacity="0.45" stroke-width="1"/>
        <!-- Status Bar -->
        <rect x="284" y="138" width="72" height="5" fill="${accent}"/>
      </g>

      <!-- D-Pad & Face Buttons Layer -->
      <g transform="translate(0, ${Math.round(shift * 0.55)})">
        <!-- Milled Chrome D-Pad -->
        <path d="M180 156 H198 V174 H216 V192 H198 V210 H180 V192 H162 V174 H180 Z"
              fill="#1E222A" stroke="${chrome}" stroke-width="1.6"/>

        <!-- Face Button Cluster Bezel -->
        <circle cx="448" cy="184" r="50" stroke="${chrome}" stroke-opacity="0.35" stroke-width="1"/>

        <!-- Triangle (Top - Rates) -->
        <g transform="translate(448, 148)">
          <circle r="15" fill="${isTri ? accent : '#1A1D24'}" stroke="${isTri ? ice : chrome}" stroke-width="1.5"/>
          <polygon points="0,-7 7,6 -7,6" fill="none" stroke="${isTri ? '#15171C' : ice}" stroke-width="1.8"/>
        </g>

        <!-- Square (Left - Setup) -->
        <g transform="translate(412, 184)">
          <circle r="15" fill="${isSq ? accent : '#1A1D24'}" stroke="${isSq ? ice : chrome}" stroke-width="1.5"/>
          <rect x="-5.5" y="-5.5" width="11" height="11" fill="none" stroke="${isSq ? '#15171C' : ice}" stroke-width="1.8"/>
        </g>

        <!-- Circle (Right - Events) -->
        <g transform="translate(484, 184)">
          <circle r="15" fill="${isCir ? accent : '#1A1D24'}" stroke="${isCir ? ice : chrome}" stroke-width="1.5"/>
          <circle r="6" fill="none" stroke="${isCir ? '#15171C' : ice}" stroke-width="1.8"/>
        </g>

        <!-- Big Cross (Bottom - Book) -->
        <g transform="translate(448, 222)">
          <circle r="18" fill="${isCross ? accent : '#1A1D24'}" stroke="${isCross ? ice : chrome}" stroke-width="1.8"/>
          <line x1="-6" y1="-6" x2="6" y2="6" stroke="${isCross ? '#15171C' : ice}" stroke-width="2.1"/>
          <line x1="6" y1="-6" x2="-6" y2="6" stroke="${isCross ? '#15171C' : ice}" stroke-width="2.1"/>
        </g>
      </g>

      <!-- Dual Analog Sticks Layer -->
      <g transform="translate(0, ${shift})">
        <circle cx="256" cy="224" r="24" fill="#15171C" stroke="${chrome}" stroke-width="1.6"/>
        <circle cx="256" cy="224" r="14" fill="${carbon}" stroke="${ice}" stroke-opacity="0.55" stroke-width="1.2"/>
        <circle cx="378" cy="224" r="24" fill="#15171C" stroke="${chrome}" stroke-width="1.6"/>
        <circle cx="378" cy="224" r="14" fill="${carbon}" stroke="${ice}" stroke-opacity="0.55" stroke-width="1.2"/>
      </g>
    </svg>
  `;
}
