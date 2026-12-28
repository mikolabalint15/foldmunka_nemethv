// Ikonok és a logó vektoros rajzai. Minden SVG a HTML-be ágyazva kerül ki,
// így nincs külön letöltés, és a színük CSS-ből állítható (currentColor).

// --- Vonalas kezelőfelület-ikonok (24×24) -------------------------------------
const UI = {
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.4 2.1L8.1 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.6 1.9Z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6.5L2 7"/>',
  pin: '<path d="M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  'arrow-right': '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  'arrow-up': '<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>',
  'arrow-up-right': '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-left': '<path d="m15 6-6 6 6 6"/>',
  'chevron-right': '<path d="m9 6 6 6-6 6"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  expand: '<path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="m21 3-7 7"/><path d="m3 21 7-7"/>',
  send: '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4Z"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/>',
  alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v5"/><path d="M12 16.5v.01"/>',
};

export function icon(name, { size = 20, cls = '' } = {}) {
  if (!UI[name]) throw new Error(`Ismeretlen ikon: ${name}`);
  return `<svg class="icon icon-${name}${cls ? ' ' + cls : ''}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${UI[name]}</svg>`;
}

/** A Facebook hivatalos „f” jele (kitöltött). */
export function facebookIcon(size = 20) {
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.3l-.5 3.5h-2.8v8.4A12 12 0 0 0 24 12Z"/></svg>`;
}

// --- A logó és a gép-piktogramok közös rajzelemei --------------------------------
// (A logójavaslat forrásából átvéve: ~/Downloads/fuvar-foldmunka-logo/marks.js)
const disc = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const wheel = (cx, cy, r = 10, hub = 3.6) => `<path fill-rule="evenodd" d="${disc(cx, cy, r)}${disc(cx, cy, hub)}"/>`;

// Teherautó oldalnézetben (jobbra néz), talaj: y=100.
function truckBody(x0 = 4, rearWheelX = 24) {
  const wr = 13.5;
  const dy = 10;
  const dx = Math.sqrt(wr * wr - dy * dy);
  const f = 90;
  const r = rearWheelX;
  return `<path fill-rule="evenodd" d="M${x0} 72H74V44a5 5 0 0 1 5-5H95a11 11 0 0 1 11 11V80H${(f + dx).toFixed(2)}A${wr} ${wr} 0 0 0 ${(f - dx).toFixed(2)} 80H${(r + dx).toFixed(2)}A${wr} ${wr} 0 0 0 ${(r - dx).toFixed(2)} 80H${x0}ZM81 46V60H100V52a6 6 0 0 0-6-6Z"/>`;
}

// Kotrókanál: a csukló a (0,0) pontban, a nyílás balra néz.
const BUCKET = 'M-8-4H7C18 0 20 15 9 23.5L-18 27.5L-9.5 18C-2.5 16.5 0.5 9-4.5 2Z';
const bucket = (x, y, rot = 0, flip = false, s = 1) => `<path d="${BUCKET}" transform="translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})"/>`;

// Kotrógép oldalnézetben (jobbra néz), talaj: y=100.
const EXCAVATOR_BODY = `<path fill-rule="evenodd" d="M17 86H63a7 7 0 0 1 0 14H17a7 7 0 0 1 0-14ZM18 90.2a2.8 2.8 0 0 0 0 5.6H62a2.8 2.8 0 0 0 0-5.6Z"/><path fill-rule="evenodd" d="M14 83V70a8 8 0 0 1 8-8H40V50a4 4 0 0 1 4-4H58a4 4 0 0 1 4 4V83ZM46 51.5V65H57V51.5Z"/><path d="M58 70L74 34L99 21" fill="none" stroke="currentColor" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M99 21L117 47" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>`;
const EXCAVATOR = `${EXCAVATOR_BODY}${bucket(117, 49, 8)}`;
// Bontókalapács (törőfej) a kanál helyén, a hegye a talajon.
const HAMMER = '<path d="M108 45H126V52H124V76H110V52H108ZM114 78H120V94L117 100L114 94Z"/>';

// --- Gép-piktogramok (kitöltött sziluettek, currentColor) ----------------------------
const PICTO = {
  // Minikotró
  kotro: { vb: '6 10 136 96', d: EXCAVATOR },
  // Minikotró bontókalapáccsal
  bonto: { vb: '6 10 136 96', d: `${EXCAVATOR_BODY}${HAMMER}` },
  // Billencs: felbillentett plató, mögötte a leborított anyag
  billencs: {
    vb: '-28 22 140 84',
    d: `${truckBody(14, 32)}${wheel(32, 90)}${wheel(90, 90)}<path d="M53 73L43 57" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M14 50H64V43H69V69H14Z" transform="rotate(-27 19 69)" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M-22 100C-14 100-10 80-2 80C6 80 9 100 17 100Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`,
  },
  // Darus teherautó
  darus: {
    vb: '-10 4 124 102',
    d: `${truckBody(4, 24)}${wheel(24, 90)}${wheel(90, 90)}<path d="M4 57H56V69H4Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><rect x="60" y="50" width="9" height="19" rx="1.5"/><path d="M64.5 50L41 13" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><path d="M41 13L14 25" fill="none" stroke="currentColor" stroke-width="5.6" stroke-linecap="round"/>${bucket(13, 26.5, -6, true, 0.8)}`,
  },
  // Kompakt rakodógép (Bobcat)
  rakodo: {
    vb: '4 22 124 84',
    d: `<path fill-rule="evenodd" d="M20 80V46a7 7 0 0 1 7-7H58a7 7 0 0 1 6 3.4L77 64V80H20ZM32 47V63H66L57 47Z"/>${wheel(36, 88, 12, 4.2)}${wheel(68, 88, 12, 4.2)}<path d="M25 33H74L93 74" fill="none" stroke="currentColor" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>${bucket(95, 72, -4, true, 0.95)}`,
  },
};

export function picto(name, { size = 40, cls = '' } = {}) {
  const p = PICTO[name];
  if (!p) throw new Error(`Ismeretlen piktogram: ${name}`);
  return `<svg class="picto${cls ? ' ' + cls : ''}" width="${size}" height="${size}" viewBox="${p.vb}" fill="currentColor" aria-hidden="true" focusable="false">${p.d}</svg>`;
}

// --- Logó --------------------------------------------------------------------
const INK = '#1b1d1f';
const YELLOW = '#ffc20e';

/** Kör alakú jel: kotrógép. dark=true → sárga korong, antracit kotró (sötét háttérre). */
export function logoMark({ size = 44, dark = true, cls = '' } = {}) {
  const bg = dark ? YELLOW : INK;
  const fg = dark ? INK : YELLOW;
  return `<svg class="logo-mark${cls ? ' ' + cls : ''}" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><circle cx="60" cy="60" r="60" fill="${bg}"/><g transform="translate(-3 13) scale(0.78)" fill="${fg}" color="${fg}">${EXCAVATOR}</g></svg>`;
}

/** A pecsét: kotró rakodja a teherautót, körfelirattal. uid: egyedi azonosító, ha több van egy oldalon. */
export function logoSeal({ size = 160, uid = 's', onYellow = false, cls = '' } = {}) {
  const k = INK;
  const a = '#ffffff';
  const b = YELLOW;
  const scene = `<g transform="translate(22.5 36.5) scale(0.365)"><g fill="${b}" color="${b}"><path fill-rule="evenodd" d="M17 86H63a7 7 0 0 1 0 14H17a7 7 0 0 1 0-14ZM18 90.2a2.8 2.8 0 0 0 0 5.6H62a2.8 2.8 0 0 0 0-5.6Z"/><path fill-rule="evenodd" d="M14 83V70a8 8 0 0 1 8-8H40V50a4 4 0 0 1 4-4H58a4 4 0 0 1 4 4V83ZM46 51.5V65H57V51.5Z"/><path d="M58 70L72 26L104 8" fill="none" stroke="${b}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M104 8L126 28" fill="none" stroke="${b}" stroke-width="6.5" stroke-linecap="round"/>${bucket(126, 30, 6)}</g><g fill="${a}" color="${a}" transform="translate(96 0)">${truckBody(4, 24)}${wheel(24, 90)}${wheel(90, 90)}<path d="M4 58H64V50H69V69H4Z" stroke="${a}" stroke-width="2" stroke-linejoin="round"/></g></g>`;
  return `<svg class="logo-seal${cls ? ' ' + cls : ''}" width="${size}" height="${size}" viewBox="0 0 120 120" role="img" aria-label="Németh Viktor – fuvarozás, földmunka"><circle cx="60" cy="60" r="60" fill="${k}"/><circle cx="60" cy="60" r="55.5" fill="none" stroke="${b}" stroke-width="1.2"/><circle cx="60" cy="60" r="38" fill="none" stroke="${b}" stroke-width="1.2"/><path id="${uid}-top" d="M17 60a43 43 0 0 1 86 0" fill="none"/><path id="${uid}-bot" d="M9.5 60a50.5 50.5 0 0 0 101 0" fill="none"/><text font-family="'Big Shoulders',sans-serif" font-weight="800" font-size="11.4" fill="${a}" letter-spacing="1.9" text-anchor="middle"><textPath href="#${uid}-top" startOffset="50%">NÉMETH VIKTOR</textPath></text><text font-family="'Big Shoulders',sans-serif" font-weight="700" font-size="7.6" fill="${b}" letter-spacing="1.5" text-anchor="middle"><textPath href="#${uid}-bot" startOffset="50%">FUVAROZÁS  •  FÖLDMUNKA</textPath></text><circle cx="13.5" cy="60" r="1.5" fill="${b}"/><circle cx="106.5" cy="60" r="1.5" fill="${b}"/>${scene}<path d="M30 74.6H90" stroke="${a}" stroke-width="1.1" stroke-linecap="round" opacity=".55"/></svg>`;
}

/** Önálló ikonfájl (favicon, alkalmazásikon): antracit, lekerekített négyzet, sárga kotró. */
export function iconSvg({ rounded = true, pad = 0 } = {}) {
  const s = 120;
  const inner = s - 2 * pad;
  const k = inner / s;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}"><rect width="${s}" height="${s}" ${rounded ? 'rx="27" ' : ''}fill="${INK}"/><g transform="translate(${pad} ${pad}) scale(${k})"><g transform="translate(2.4 16.2) scale(0.74)" fill="${YELLOW}" color="${YELLOW}">${EXCAVATOR}</g></g></svg>`;
}
