/**
 * ============================================================================
 *  HOW TO SWAP IN A REAL GAMING CAFE IN 10 MINUTES
 * ============================================================================
 *  1. BRAND & COPY (2 min):
 *     Edit `brand.name`, `brand.shortName`, `brand.tagline`, and `brand.subline`.
 *     Update `theme.accent` if the client has a signature brand accent color.
 *
 *  2. LOCATION & CONTACT (2 min):
 *     Replace `location` fields (city, area, address, mapEmbedUrl, directionsUrl)
 *     and `contact` (`phone`, `phoneHref`, `whatsapp` as country code + digits
 *     with NO "+" or spaces, e.g. "919876543210").
 *
 *  3. HOURS, RIGS & RATES (3 min):
 *     Adjust `hours.schedule` (0 = Sun .. 6 = Sat; use 25 for 01:00 next day).
 *     Update `devices`, `memberships`, and `nightPass` with the cafe's real
 *     seat counts, INR pricing, and hardware specs.
 *
 *  4. EVENTS & REVIEWS (2 min):
 *     Set `events.nextTournament.dateISO` (or leave `null` to auto-target the
 *     next upcoming Friday at 19:00 IST), prize pool, past winners, and real
 *     player reviews in `reviews`.
 *
 *  5. PHOTOS (1 min):
 *     Drop the client's optimized WebP + fallback images into `/public/assets/`
 *     matching the filenames in `images`, or update the paths below.
 *
 *  Everything across all 5 routes, SEO metadata, JSON-LD schema, WhatsApp
 *  booking links, live open/closed status, and 3D controller callouts reads
 *  directly from this single file.
 * ============================================================================
 */

export const CONFIG = {
  brand: {
    name: 'NOCLIP Esports Lounge',
    shortName: 'NOCLIP',
    subline: 'Esports Lounge',
    tagline: 'Log in. Lose track of time.',
    heroSummary:
      'High-refresh RTX rigs, 65-inch console bays, room-scale VR, and direct-drive sim racing in the heart of Gandhipuram.',
    demoNotice:
      'Sample demonstration site. Prices, photos, seat availability, and player reviews shown here are sample placeholders.',
    studio: {
      name: 'IONROOK',
      label: 'Demo by IONROOK',
      url: 'https://ionrook.com'
    }
  },

  theme: {
    graphite: '#15171C',
    carbon: '#22262E',
    ice: '#E8EEF7',
    chrome: '#A9B1BD',
    accent: '#FF5B1F'
  },

  location: {
    city: 'Coimbatore',
    area: 'Gandhipuram',
    state: 'Tamil Nadu',
    postalCode: '641012',
    country: 'IN',
    address: 'No. 48, 2nd Floor, Cross Cut Road, Gandhipuram, Coimbatore, Tamil Nadu 641012',
    landmark: 'Above Apex Electronics, 200m from Gandhipuram Town Bus Stand',
    parking: 'Covered two-wheeler bay for 30 bikes behind the building. Paid four-wheeler parking across Cross Cut Road.',
    coordinates: { lat: 11.0183, lng: 76.9674 },
    directionsUrl: 'https://www.google.com/maps/search/?api=1&query=Cross+Cut+Road+Gandhipuram+Coimbatore+641012',
    mapEmbedUrl:
      'https://www.openstreetmap.org/export/embed.html?bbox=76.9600%2C11.0135%2C76.9750%2C11.0235&layer=mapnik&marker=11.0183%2C76.9674'
  },

  contact: {
    phone: '+91 98765 43210',
    phoneHref: 'tel:+919876543210',
    whatsapp: '919876543210',
    email: 'arena@noclipesports.example'
  },

  hours: {
    timezone: 'Asia/Kolkata',
    summary: 'Open 11:00 to 23:00 daily. Till 01:00 on Fri and Sat.',
    rows: [
      { days: 'Sun to Thu', time: '11:00 to 23:00' },
      { days: 'Fri and Sat', time: '11:00 to 01:00' }
    ],
    // 0 = Sunday, 6 = Saturday. close > 24 means after midnight next morning.
    schedule: {
      0: { open: 11, close: 23 },
      1: { open: 11, close: 23 },
      2: { open: 11, close: 23 },
      3: { open: 11, close: 23 },
      4: { open: 11, close: 23 },
      5: { open: 11, close: 25 },
      6: { open: 11, close: 25 }
    }
  },

  currency: {
    symbol: '₹',
    code: 'INR'
  },

  devices: [
    {
      id: 'pc',
      name: 'Gaming PC',
      shortName: 'PC Zone',
      count: 24,
      unitLabel: 'PCs',
      rateLabel: '₹80 / hour',
      packLabel: '₹350 for 5 hours',
      hourlyRate: 80,
      fiveHourPack: 350,
      billingUnit: 'hour',
      minUnits: 1,
      maxUnits: 8,
      unitStep: 1,
      maxPlayers: 10,
      perPlayer: true,
      specs: 'RTX-class GPUs, 240Hz IPS monitors, low-latency optical keyboards, 1 Gbps fiber',
      summary: '24 tuned battle stations built for zero-stutter competitive queues and 5-stack scrims.'
    },
    {
      id: 'console',
      name: 'Console Bay',
      shortName: 'Console Bays',
      count: 8,
      unitLabel: 'bays',
      rateLabel: '₹150 / hour',
      packLabel: 'Up to 4 players per bay',
      hourlyRate: 150,
      billingUnit: 'hour',
      minUnits: 1,
      maxUnits: 6,
      unitStep: 1,
      maxPlayers: 4,
      perPlayer: false,
      specs: '65-inch 4K 120Hz displays, deep acoustic lounge seating, four wireless controllers',
      summary: 'Private 4-player sofa bays with dedicated audio so your squad can call plays without bleed.'
    },
    {
      id: 'vr',
      name: 'VR Pod',
      shortName: 'VR Pods',
      count: 2,
      unitLabel: 'pods',
      rateLabel: '₹200 / 30 min',
      packLabel: 'Room-scale wireless tracking',
      sessionRate: 200,
      sessionMinutes: 30,
      billingUnit: 'session',
      minUnits: 1,
      maxUnits: 4,
      unitStep: 1,
      maxPlayers: 2,
      perPlayer: true,
      specs: 'Untethered high-res headsets, padded 3m x 3m motion floor, spectator live feed',
      summary: 'Two full room-scale pods with cleanable face interfaces and a floor marshal on hand.'
    },
    {
      id: 'racing',
      name: 'Sim-Racing Rig',
      shortName: 'Racing Rig',
      count: 6,
      unitLabel: 'seats',
      rateLabel: '₹150 / 20 min',
      packLabel: '6-seat linked grid',
      sessionRate: 150,
      sessionMinutes: 20,
      billingUnit: 'session',
      minUnits: 1,
      maxUnits: 6,
      unitStep: 1,
      maxPlayers: 6,
      perPlayer: true,
      specs: 'Direct-drive force feedback wheels, load-cell pedals, triple-curved cockpits',
      summary: 'Six networked bucket-seat cockpits. Race solo time trials or grid up against five friends.'
    }
  ],

  extras: [
    {
      id: 'stream-booth',
      name: 'Streaming Booth',
      metric: '01 booth',
      specs: 'Acoustic glass room, dual-PC capture, dynamic broadcast mic, key lighting',
      detail: 'Available on hourly booking for creators, tournament shoutcasters, and scrim reviews.'
    },
    {
      id: 'fuel-bar',
      name: 'Snacks & Shakes Counter',
      metric: 'In-arena',
      specs: 'Cold brew, thick protein shakes, loaded fries, toasted paninis, chilled energy',
      detail: 'Ordered directly from your seat HUD and delivered between rounds.'
    }
  ],

  nightPass: {
    name: 'Late Night Pass',
    schedule: 'Fri and Sat · 22:00 to 01:00',
    price: 299,
    note: '3 hours of uninterrupted PC arena play plus one house cold brew or shake.'
  },

  memberships: [
    {
      id: 'bronze',
      tier: 'Bronze',
      hours: 20,
      price: 1299,
      effectiveHourly: 65,
      perks: 'Valid 45 days · Priority queue skip · Saved peripheral profile'
    },
    {
      id: 'silver',
      tier: 'Silver',
      hours: 50,
      price: 2999,
      effectiveHourly: 60,
      featured: true,
      perks: 'Valid 90 days · Priority queue skip · 1 free Friday tournament entry'
    },
    {
      id: 'gold',
      tier: 'Gold',
      hours: 120,
      price: 5999,
      effectiveHourly: 50,
      perks: 'Valid 180 days · Instant seat hold · Free streaming booth hour monthly'
    }
  ],

  events: {
    nextTournament: {
      title: 'Friday Arena Showdown',
      subtitle: '5v5 Tactical Bracket + 1v1 Sim-Race Sprint',
      // Set an explicit ISO string e.g. '2026-12-25T19:00:00+05:30', or null to auto-pick next Friday 19:00 IST
      dateISO: null,
      dayLabel: 'Every Friday · Check-in 18:30 · First map 19:00',
      prizePool: '₹10,000',
      entryFee: '₹150 per player (₹750 per 5-stack)',
      format: 'Double elimination · LAN low-ping servers · Live caster booth',
      slotsTotal: 16,
      slotsLeft: 4
    },
    leaderboard: [
      { rank: '01', squad: 'Kovai Drift', discipline: '5v5 Arena Cup', points: '2,480', prize: '₹6,000' },
      { rank: '02', squad: 'RS Puram Five', discipline: '5v5 Arena Cup', points: '2,310', prize: '₹2,500' },
      { rank: '03', squad: 'Apex Gandhipuram', discipline: '5v5 Arena Cup', points: '2,140', prize: '₹1,500' },
      { rank: '04', squad: 'Harish V.', discipline: 'Sim-Race Hotlap', points: '1:41.208', prize: 'Free 5h Pass' },
      { rank: '05', squad: 'ZeroPing CBE', discipline: '5v5 Arena Cup', points: '1,960', prize: 'Qualified' },
      { rank: '06', squad: 'Peelamedu Pulse', discipline: 'Console 2v2', points: '1,890', prize: 'Qualified' }
    ],
    bookings: [
      {
        id: 'lan-nights',
        title: 'LAN Party Nights',
        tag: 'Fri & Sat · 22:00 to 01:00',
        summary: 'Lock in a row of 10 PCs for custom lobbies, sound-off callouts, and late-night shakes.',
        cta: 'Reserve a LAN row'
      },
      {
        id: 'birthdays',
        title: 'Birthday Squad Takeover',
        tag: 'Up to 20 guests · Custom bracket',
        summary: 'Private console bays, sim-racing shootout, custom scoreboard on the main wall, and snack platters.',
        cta: 'Plan a birthday slot'
      },
      {
        id: 'college',
        title: 'College Team Scrims & Fests',
        tag: 'PSG · CIT · Kumaraguru · Amrita squads',
        summary: 'Dedicated 5v5 practice blocks with tournament admin support and discounted student day rates.',
        cta: 'Book college block'
      }
    ]
  },

  reviews: {
    rating: 4.9,
    count: 214,
    items: [
      {
        name: 'Harish',
        context: 'Plays racing sims every weekend',
        quote: 'The direct-drive wheels are tuned properly and all six cockpits are linked. My friends and I do a 20-minute grid race every Sunday evening.'
      },
      {
        name: 'Karthik',
        context: 'Books the 5-hour PC pack twice a week',
        quote: 'Steady 240Hz frames, clean mousepads, and zero packet loss. Easily the sharpest setup around Gandhipuram.'
      },
      {
        name: 'Divya',
        context: 'Brings a four-person console squad on Saturdays',
        quote: 'Having a proper 65-inch screen and sofa bay where you can actually hear your friends instead of loud neon chaos makes all the difference.'
      },
      {
        name: 'Praveen',
        context: 'Competes in the Friday tournament',
        quote: 'Brackets run on time, the prize payout is instant, and the caster booth gives the finals a real arena atmosphere.'
      },
      {
        name: 'Santhosh',
        context: 'Silver member from Peelamedu',
        quote: 'Skipping the Friday evening queue with the Silver pass alone pays for itself. Plus the cold brew counter saves stepping outside.'
      },
      {
        name: 'Meenakshi',
        context: 'Hosted a birthday group in the VR pods',
        quote: 'None of us had tried wireless room-scale VR before. The staff walked everyone through it and we booked a second round immediately.'
      }
    ]
  },

  // Maps sections & routes to the 3D controller face buttons and HUD glyphs
  controllerMap: {
    home: { button: 'none', glyph: 'reticle', label: 'Arena Lobby' },
    rates: { button: 'triangle', glyph: 'triangle', label: 'Rates & Passes' },
    setup: { button: 'square', glyph: 'square', label: 'Arena Setup' },
    events: { button: 'circle', glyph: 'circle', label: 'Tournaments & LAN' },
    book: { button: 'cross', glyph: 'cross', label: 'Book a Slot' }
  },

  // Callouts attached to exploded 3D controller layers on /setup
  explodedCallouts: [
    { part: 'shell', stat: '24 PCs', detail: 'RTX-class battle stations' },
    { part: 'touchpad', stat: '240Hz', detail: 'Low-latency IPS panels' },
    { part: 'buttons', stat: '8 console bays', detail: '65-inch 4K lounge seating' },
    { part: 'core', stat: '2 VR pods', detail: 'Room-scale wireless tracking' },
    { part: 'sticks', stat: '6-seat sim rig', detail: 'Direct-drive linked grid' }
  ],

  // 15 Floating HUD images (mix of lounge shots and original sci-fi game worlds)
  images: [
    {
      id: 'lounge-interior',
      src: '/assets/lounge-interior.webp',
      fallback: '/assets/lounge-interior.jpg',
      width: 640,
      height: 420,
      label: 'Arena floor · Gandhipuram',
      alt: 'Architectural gaming arena floor in dark graphite steel with crisp signal orange linear lighting',
      zones: ['home', 'setup'],
      depth: 0.72,
      mobile: true
    },
    {
      id: 'pc-zone',
      src: '/assets/pc-zone.webp',
      fallback: '/assets/pc-zone.jpg',
      width: 640,
      height: 420,
      label: 'PC zone · 24 seats',
      alt: 'Row of twenty-four matte graphite gaming PCs with 240Hz monitors and subtle warm orange rim light',
      zones: ['home', 'setup', 'rates'],
      depth: 0.85,
      mobile: true
    },
    {
      id: 'console-bay',
      src: '/assets/console-bay.webp',
      fallback: '/assets/console-bay.jpg',
      width: 640,
      height: 420,
      label: 'Console bay · 65 inch',
      alt: 'Private acoustic console lounge bay with dark charcoal sofa and 65-inch display',
      zones: ['home', 'setup', 'rates'],
      depth: 0.56,
      mobile: true
    },
    {
      id: 'vr-pod',
      src: '/assets/vr-pod.webp',
      fallback: '/assets/vr-pod.jpg',
      width: 560,
      height: 680,
      label: 'VR pod 02 · Room scale',
      alt: 'Player in a matte graphite wireless VR headset inside a motion-tracked arena bay with orange boundary markers',
      zones: ['home', 'setup'],
      depth: 0.9,
      mobile: true
    },
    {
      id: 'racing-rig',
      src: '/assets/racing-rig.webp',
      fallback: '/assets/racing-rig.jpg',
      width: 640,
      height: 420,
      label: 'Sim grid · 6 cockpits',
      alt: 'Six linked sim-racing bucket seat rigs with direct-drive steering wheels and curved telemetry screens',
      zones: ['home', 'setup', 'rates'],
      depth: 0.65,
      mobile: true
    },
    {
      id: 'friday-finals',
      src: '/assets/friday-finals.webp',
      fallback: '/assets/friday-finals.jpg',
      width: 640,
      height: 420,
      label: 'Friday finals · ₹10,000 pool',
      alt: 'Esports crowd cheering behind glass partitions during a Friday evening tournament match',
      zones: ['home', 'events'],
      depth: 0.78,
      mobile: true
    },
    {
      id: 'controller-hands',
      src: '/assets/controller-hands.webp',
      fallback: '/assets/controller-hands.jpg',
      width: 600,
      height: 440,
      label: 'Input · 1000Hz polling',
      alt: 'Close-up of player hands gripping a custom matte carbon and brushed chrome gamepad with an orange lit button',
      zones: ['home', 'book'],
      depth: 0.62,
      mobile: false
    },
    {
      id: 'snack-counter',
      src: '/assets/snack-counter.webp',
      fallback: '/assets/snack-counter.jpg',
      width: 600,
      height: 440,
      label: 'Fuel bar · Shakes & brew',
      alt: 'Minimalist dark carbon espresso and shake counter inside the gaming lounge with warm amber downlights',
      zones: ['setup', 'book'],
      depth: 0.52,
      mobile: true
    },
    {
      id: 'stream-booth',
      src: '/assets/stream-booth.webp',
      fallback: '/assets/stream-booth.jpg',
      width: 640,
      height: 420,
      label: 'Broadcast · Stream booth',
      alt: 'Sound-isolated glass streaming and shoutcasting booth with broadcast microphone and dual monitors',
      zones: ['setup', 'events'],
      depth: 0.68,
      mobile: false
    },
    {
      id: 'world-orbital',
      src: '/assets/world-orbital.webp',
      fallback: '/assets/world-orbital.jpg',
      width: 640,
      height: 420,
      label: 'World 01 · Orbital dock',
      alt: 'Original sci-fi concept art of a brutalist orbital space station corridor lit by narrow orange beacon strips',
      zones: ['home', 'rates'],
      depth: 0.44,
      mobile: true
    },
    {
      id: 'world-exoplanet',
      src: '/assets/world-exoplanet.webp',
      fallback: '/assets/world-exoplanet.jpg',
      width: 640,
      height: 420,
      label: 'World 02 · Basalt ridge',
      alt: 'Original sci-fi concept art of an alien basalt canyon under twin moons and an orange horizon haze',
      zones: ['home', 'events'],
      depth: 0.48,
      mobile: true
    },
    {
      id: 'world-megacity',
      src: '/assets/world-megacity.webp',
      fallback: '/assets/world-megacity.jpg',
      width: 580,
      height: 660,
      label: 'World 03 · Sector 09',
      alt: 'Original sci-fi concept art of a rain-washed futuristic megacity spire in steel grey and signal orange',
      zones: ['home', 'book'],
      depth: 0.54,
      mobile: true
    },
    {
      id: 'world-circuit',
      src: '/assets/world-circuit.webp',
      fallback: '/assets/world-circuit.jpg',
      width: 640,
      height: 420,
      label: 'World 04 · Apex circuit',
      alt: 'Original futuristic night racing track curving through dark concrete tunnels with orange telemetry gantries',
      zones: ['rates', 'events'],
      depth: 0.6,
      mobile: true
    },
    {
      id: 'lan-squad',
      src: '/assets/lan-squad.webp',
      fallback: '/assets/lan-squad.jpg',
      width: 640,
      height: 420,
      label: 'LAN night · 5-stack row',
      alt: 'Five players in headphones calling plays side by side along a sleek dark arena desk',
      zones: ['events', 'book'],
      depth: 0.74,
      mobile: true
    },
    {
      id: 'hardware-macro',
      src: '/assets/hardware-macro.webp',
      fallback: '/assets/hardware-macro.jpg',
      width: 600,
      height: 440,
      label: 'Hardware · 240Hz optical',
      alt: 'Macro architectural photograph of anodized carbon metal fins, glass cooling, and a single orange status LED',
      zones: ['setup', 'rates'],
      depth: 0.58,
      mobile: false
    }
  ],

  seo: {
    '/': {
      title: 'NOCLIP Esports Lounge | Gaming Cafe in Gandhipuram, Coimbatore',
      description:
        'Log in. Lose track of time. 24 RTX gaming PCs (240Hz), 8 console bays, 2 VR pods, and 6 sim-racing rigs in Gandhipuram, Coimbatore. Book on WhatsApp.'
    },
    '/rates': {
      title: 'Rates, Passes & Slot Finder | NOCLIP Esports Lounge',
      description:
        'Hourly PC, console bay, VR pod, and sim-racing rates in Coimbatore. Calculate your session cost live and book instantly on WhatsApp.'
    },
    '/setup': {
      title: 'Arena Hardware & Setup | NOCLIP Esports Lounge',
      description:
        'Explore our 24 RTX 240Hz gaming PCs, 65-inch console bays, room-scale VR pods, 6-seat linked sim-racing grid, streaming booth, and shake counter.'
    },
    '/events': {
      title: 'Friday Tournaments & LAN Nights | NOCLIP Esports Lounge',
      description:
        'Weekly ₹10,000 Friday tournaments, late-night LAN parties, birthday squad bookings, and college scrim blocks in Coimbatore.'
    },
    '/book': {
      title: 'Book a Slot on WhatsApp | NOCLIP Esports Lounge',
      description:
        'Reserve your PC, console bay, VR pod, or racing rig at NOCLIP Esports Lounge, Cross Cut Road, Gandhipuram. Open 11:00 to 23:00 daily.'
    }
  }
};

/**
 * Helper to build a pre-filled WhatsApp deep-link URL from config.
 */
export function buildWhatsAppUrl(message) {
  const digits = String(CONFIG.contact.whatsapp).replace(/[^\d]/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Returns live open/closed status & realistic sample free-seat count
 * derived from the current time in IST (changes gently every minute).
 */
export function getArenaLiveStatus(now = new Date()) {
  const istString = now.toLocaleString('en-US', { timeZone: CONFIG.hours.timezone });
  const ist = new Date(istString);
  const day = ist.getDay();
  const hour = ist.getHours();
  const minute = ist.getMinutes();

  // Check if we're in the post-midnight extension of yesterday's Fri/Sat shift
  const prevDay = (day + 6) % 7;
  const prevSched = CONFIG.hours.schedule[prevDay];
  const todaySched = CONFIG.hours.schedule[day];

  const inAfterMidnight = prevSched.close > 24 && hour < prevSched.close - 24;
  const inTodayShift = hour >= todaySched.open && hour < Math.min(24, todaySched.close);
  const isOpen = inAfterMidnight || inTodayShift;

  const pcDevice = CONFIG.devices.find((d) => d.id === 'pc');
  const totalPCs = pcDevice ? pcDevice.count : 24;

  // Deterministic pseudo-variation per minute so seats drift naturally without jarring jumps
  const minuteBucket = Math.floor(now.getTime() / 60000);
  const wave = Math.sin(minuteBucket * 0.7) * 2.5 + Math.cos(minuteBucket * 0.31) * 1.5;
  const peakLoad = hour >= 17 && hour <= 22 ? 0.62 : 0.38;
  const baseFree = Math.round(totalPCs * (1 - peakLoad) + wave);
  const freePCs = Math.max(3, Math.min(totalPCs - 2, baseFree));

  const closeLabel = todaySched.close > 24
    ? `0${todaySched.close - 24}:00`
    : `${todaySched.close}:00`;

  return {
    isOpen,
    freePCs,
    totalPCs,
    closeLabel,
    openLabel: `${todaySched.open}:00`,
    statusText: isOpen
      ? `Open now · ${freePCs} PCs free`
      : `Opens at ${todaySched.open}:00 · Pre-book open`,
    subText: isOpen
      ? `Open till ${closeLabel} · ${CONFIG.location.area}`
      : `${CONFIG.hours.summary}`
  };
}

/**
 * Returns the next tournament Date object (uses dateISO if set and in future,
 * otherwise computes the next Friday at 19:00 IST).
 */
export function getNextTournamentDate(now = new Date()) {
  if (CONFIG.events.nextTournament.dateISO) {
    const parsed = new Date(CONFIG.events.nextTournament.dateISO);
    if (!Number.isNaN(parsed.getTime()) && parsed.getTime() > now.getTime()) {
      return parsed;
    }
  }
  const target = new Date(now.getTime());
  // Move to upcoming Friday (5)
  const day = target.getDay();
  let daysAhead = (5 - day + 7) % 7;
  if (daysAhead === 0 && target.getHours() >= 19) {
    daysAhead = 7;
  }
  target.setDate(target.getDate() + daysAhead);
  target.setHours(19, 0, 0, 0);
  return target;
}
