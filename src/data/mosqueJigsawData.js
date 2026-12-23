export const PUZZLE_IMAGE = '/images/mosque-puzzle.jpg';
export const GRID_SIZE = 3;

const FALLBACK_MOSQUE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0F766E"/>
      <stop offset="55%" stop-color="#2DD4BF"/>
      <stop offset="100%" stop-color="#FEF3C7"/>
    </linearGradient>
    <linearGradient id="dome" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FDE68A"/>
      <stop offset="55%" stop-color="#F59E0B"/>
      <stop offset="100%" stop-color="#D97706"/>
    </linearGradient>
  </defs>
  <rect width="600" height="600" fill="url(#sky)"/>
  <!-- Moon & Stars -->
  <path d="M125 68 C95 68 74 90 74 118 C74 146 95 168 125 168 C138 168 150 163 159 155 C140 158 122 149 114 134 C104 116 108 94 123 81 C132 73 145 69 158 72 C148 69 137 68 125 68 Z" fill="#FDE68A"/>
  <path d="M460 80 L466 96 L482 102 L466 108 L460 124 L454 108 L438 102 L454 96 Z" fill="#FDE68A"/>
  <path d="M210 104 L214 114 L224 118 L214 122 L210 132 L206 122 L196 118 L206 114 Z" fill="#FFFDF7"/>
  <path d="M518 148 L522 158 L532 162 L522 166 L518 176 L514 166 L504 162 L514 158 Z" fill="#FFFDF7"/>
  <!-- Courtyard ground -->
  <rect x="0" y="470" width="600" height="130" fill="#0D9488"/>
  <rect x="0" y="470" width="600" height="18" fill="#FDE68A"/>
  <!-- Left & Right Minarets -->
  <rect x="86" y="210" width="46" height="260" fill="#FFFDF7" stroke="#006A61" stroke-width="4"/>
  <rect x="78" y="202" width="62" height="14" rx="4" fill="#F59E0B" stroke="#92400E" stroke-width="3"/>
  <rect x="92" y="160" width="34" height="42" fill="#FEF3C7" stroke="#006A61" stroke-width="3"/>
  <polygon points="88,160 109,108 130,160" fill="url(#dome)" stroke="#92400E" stroke-width="3"/>
  <circle cx="109" cy="96" r="8" fill="#FDE68A"/>
  <rect x="468" y="210" width="46" height="260" fill="#FFFDF7" stroke="#006A61" stroke-width="4"/>
  <rect x="460" y="202" width="62" height="14" rx="4" fill="#F59E0B" stroke="#92400E" stroke-width="3"/>
  <rect x="474" y="160" width="34" height="42" fill="#FEF3C7" stroke="#006A61" stroke-width="3"/>
  <polygon points="470,160 491,108 512,160" fill="url(#dome)" stroke="#92400E" stroke-width="3"/>
  <circle cx="491" cy="96" r="8" fill="#FDE68A"/>
  <!-- Side Domes -->
  <path d="M148 296 C148 248 168 222 192 206 C216 222 236 248 236 296 Z" fill="#0D9488" stroke="#006A61" stroke-width="4"/>
  <path d="M364 296 C364 248 384 222 408 206 C432 222 452 248 452 296 Z" fill="#0D9488" stroke="#006A61" stroke-width="4"/>
  <!-- Central Dome -->
  <path d="M210 296 C210 212 248 156 300 124 C352 156 390 212 390 296 Z" fill="url(#dome)" stroke="#92400E" stroke-width="4"/>
  <line x1="300" y1="124" x2="300" y2="96" stroke="#92400E" stroke-width="5"/>
  <path d="M303 68 C291 68 282 77 282 88 C282 99 291 108 303 108 C308 108 313 106 317 103 C309 104 301 101 297 95 C292 89 292 80 297 74 C301 69 309 67 317 69 C313 68 308 68 303 68 Z" fill="#FDE68A" stroke="#92400E" stroke-width="2"/>
  <!-- Main Mosque Walls -->
  <rect x="138" y="296" width="324" height="174" fill="#FFFDF7" stroke="#006A61" stroke-width="4"/>
  <rect x="138" y="296" width="324" height="16" fill="#0D9488"/>
  <!-- Arched Door & Windows -->
  <path d="M254 470 V386 C254 354 274 336 300 326 C326 336 346 354 346 386 V470 Z" fill="#0D9488" stroke="#F59E0B" stroke-width="5"/>
  <path d="M168 424 V368 C168 350 180 340 194 334 C208 340 220 350 220 368 V424 Z" fill="#B3FFF3" stroke="#006A61" stroke-width="4"/>
  <path d="M380 424 V368 C380 350 392 340 406 334 C420 340 432 350 432 368 V424 Z" fill="#B3FFF3" stroke="#006A61" stroke-width="4"/>
  <!-- Palm Accents -->
  <rect x="34" y="400" width="12" height="70" fill="#92400E"/>
  <circle cx="40" cy="390" r="24" fill="#10B981"/>
  <rect x="554" y="400" width="12" height="70" fill="#92400E"/>
  <circle cx="560" cy="390" r="24" fill="#10B981"/>
</svg>`;

export const MOSQUE_FALLBACK_IMAGE = `data:image/svg+xml;utf8,${encodeURIComponent(
  FALLBACK_MOSQUE_SVG
)}`;

/**
 * Returns a shuffled array of tile indices [0..size-1] guaranteed not to be already solved.
 */
export function getShuffledBoard(size = GRID_SIZE * GRID_SIZE) {
  const solved = Array.from({ length: size }, (_, idx) => idx);
  if (size <= 1) return solved;

  for (let attempt = 0; attempt < 25; attempt += 1) {
    const copy = [...solved];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    const isAlreadySolved = copy.every((val, idx) => val === idx);
    if (!isAlreadySolved) {
      return copy;
    }
  }

  const fallback = [...solved];
  [fallback[0], fallback[size - 1]] = [fallback[size - 1], fallback[0]];
  return fallback;
}
