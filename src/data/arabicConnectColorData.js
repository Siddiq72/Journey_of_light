export const ARABIC_LETTERS = [
  { id: 1, letter: 'ا', tamilName: 'அலிஃப்' },
  { id: 2, letter: 'ب', tamilName: 'பா' },
  { id: 3, letter: 'ت', tamilName: 'தா' },
  { id: 4, letter: 'ث', tamilName: 'ஸா' },
  { id: 5, letter: 'ج', tamilName: 'ஜீம்' },
  { id: 6, letter: 'ح', tamilName: 'ஹா' },
  { id: 7, letter: 'خ', tamilName: 'கா' },
  { id: 8, letter: 'د', tamilName: 'தால்' },
  { id: 9, letter: 'ذ', tamilName: 'த்ஸால்' },
  { id: 10, letter: 'ر', tamilName: 'ரா' },
  { id: 11, letter: 'ز', tamilName: 'ஸாய்' },
  { id: 12, letter: 'س', tamilName: 'ஸீன்' },
  { id: 13, letter: 'ش', tamilName: 'ஷீன்' },
  { id: 14, letter: 'ص', tamilName: 'ஸாத்' },
  { id: 15, letter: 'ض', tamilName: 'ழாத்' },
  { id: 16, letter: 'ط', tamilName: 'தா' },
  { id: 17, letter: 'ظ', tamilName: 'ழா' },
  { id: 18, letter: 'ع', tamilName: 'ஐன்' },
  { id: 19, letter: 'غ', tamilName: 'ஃகைன்' },
  { id: 20, letter: 'ف', tamilName: 'ஃபா' },
  { id: 21, letter: 'ق', tamilName: 'காஃப்' },
  { id: 22, letter: 'ك', tamilName: 'காஃப்' },
  { id: 23, letter: 'ل', tamilName: 'லாம்' },
  { id: 24, letter: 'م', tamilName: 'மீம்' },
  { id: 25, letter: 'ن', tamilName: 'நூன்' },
  { id: 26, letter: 'ه', tamilName: 'ஹா' },
  { id: 27, letter: 'و', tamilName: 'வாவ்' },
  { id: 28, letter: 'ي', tamilName: 'யா' },
];

/**
 * Returns a freshly shuffled array of all 28 Arabic letters using Fisher-Yates shuffle.
 */
export function getShuffledLetters() {
  const copy = [...ARABIC_LETTERS];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// 28 ordered SVG path definitions inside viewBox="0 0 400 320" that draw a symmetrical Mosque step by step
export const MOSQUE_BUILD_STEPS = [
  // Steps 1-4: Ground baseline, courtyard steps, left & right outer walls
  { step: 1, d: 'M 20 294 H 380' },
  { step: 2, d: 'M 42 294 V 280 H 358 V 294' },
  { step: 3, d: 'M 94 280 V 168 H 200' },
  { step: 4, d: 'M 306 280 V 168 H 200' },

  // Steps 5-10: Left minaret shaft, balcony, lantern, spire, and crescent
  { step: 5, d: 'M 62 280 V 116' },
  { step: 6, d: 'M 88 280 V 116' },
  { step: 7, d: 'M 56 116 H 94 V 108 H 56 Z' },
  { step: 8, d: 'M 65 108 V 86 H 85 V 108' },
  { step: 9, d: 'M 62 86 L 75 56 L 88 86 Z' },
  {
    step: 10,
    d: 'M 76 38 C 70 38, 66 42, 66 47 C 66 52, 70 56, 76 56 C 78 56, 80 55, 82 54 C 78 54.5, 74 53, 72 50 C 70 47, 70 44, 72 41 C 74 39, 78 38.5, 82 39 C 80 38.3, 78 38, 76 38 Z',
  },

  // Steps 11-16: Right minaret shaft, balcony, lantern, spire, and crescent
  { step: 11, d: 'M 312 280 V 116' },
  { step: 12, d: 'M 338 280 V 116' },
  { step: 13, d: 'M 306 116 H 344 V 108 H 306 Z' },
  { step: 14, d: 'M 315 108 V 86 H 335 V 108' },
  { step: 15, d: 'M 312 86 L 325 56 L 338 86 Z' },
  {
    step: 16,
    d: 'M 326 38 C 320 38, 316 42, 316 47 C 316 52, 320 56, 326 56 C 328 56, 330 55, 332 54 C 328 54.5, 324 53, 322 50 C 320 47, 320 44, 322 41 C 324 39, 328 38.5, 332 39 C 330 38.3, 328 38, 326 38 Z',
  },

  // Steps 17-20: Central facade frame, cornice trim, left & right small side domes
  { step: 17, d: 'M 148 280 V 176 H 252 V 280' },
  { step: 18, d: 'M 94 176 H 306' },
  { step: 19, d: 'M 98 168 C 98 142, 109 128, 122 120 C 135 128, 146 142, 146 168' },
  { step: 20, d: 'M 254 168 C 254 142, 265 128, 278 120 C 291 128, 302 142, 302 168' },

  // Steps 21-24: Large central onion dome (left arc, right arc, base band, crescent finial)
  { step: 21, d: 'M 142 168 C 142 118, 166 86, 200 66' },
  { step: 22, d: 'M 258 168 C 258 118, 234 86, 200 66' },
  { step: 23, d: 'M 138 168 H 262 V 160 H 138 Z' },
  {
    step: 24,
    d: 'M 200 66 V 54 M 202 28 C 194 28, 189 34, 189 41 C 189 48, 194 54, 202 54 C 205 54, 208 53, 210 51 C 205 52, 200 50, 198 46 C 195 42, 195 37, 198 34 C 200 31, 205 30, 210 31 C 208 29, 205 28, 202 28 Z',
  },

  // Steps 25-28: Central arched entrance doorway, left window, right window, night-sky stars
  { step: 25, d: 'M 170 280 V 218 C 170 198, 184 186, 200 180 C 216 186, 230 198, 230 218 V 280' },
  { step: 26, d: 'M 110 250 V 218 C 110 206, 118 200, 126 196 C 134 200, 142 206, 142 218 V 250 Z' },
  { step: 27, d: 'M 258 250 V 218 C 258 206, 266 200, 274 196 C 282 200, 290 206, 290 218 V 250 Z' },
  {
    step: 28,
    d: 'M 136 48 L 138 54 L 144 56 L 138 58 L 136 64 L 134 58 L 128 56 L 134 54 Z M 264 48 L 266 54 L 272 56 L 266 58 L 264 64 L 262 58 L 256 56 L 262 54 Z M 40 66 L 42 71 L 47 73 L 42 75 L 40 80 L 38 75 L 33 73 L 38 71 Z M 360 66 L 362 71 L 367 73 L 362 75 L 360 80 L 358 75 L 353 73 L 358 71 Z',
  },
];

// Colorable filled SVG paths matching viewBox="0 0 400 320" for Stage 2
export const MOSQUE_REGIONS = {
  sky: 'M 0 0 H 400 V 320 H 0 Z',
  walls: [
    'M 94 168 H 306 V 280 H 94 Z',
    'M 42 280 H 358 V 294 H 42 Z',
  ],
  minarets: [
    'M 62 116 H 88 V 280 H 62 Z',
    'M 56 108 H 94 V 116 H 56 Z',
    'M 65 86 H 85 V 108 H 65 Z',
    'M 62 86 L 75 56 L 88 86 Z',
    'M 312 116 H 338 V 280 H 312 Z',
    'M 306 108 H 344 V 116 H 306 Z',
    'M 315 86 H 335 V 108 H 315 Z',
    'M 312 86 L 325 56 L 338 86 Z',
  ],
  sideDomes: [
    'M 98 168 C 98 142, 109 128, 122 120 C 135 128, 146 142, 146 168 Z',
    'M 254 168 C 254 142, 265 128, 278 120 C 291 128, 302 142, 302 168 Z',
  ],
  dome: [
    'M 142 168 C 142 118, 166 86, 200 66 C 234 86, 258 118, 258 168 Z',
    'M 138 160 H 262 V 168 H 138 Z',
  ],
  door: 'M 170 280 V 218 C 170 198, 184 186, 200 180 C 216 186, 230 198, 230 218 V 280 Z',
  windows: [
    'M 110 250 V 218 C 110 206, 118 200, 126 196 C 134 200, 142 206, 142 218 V 250 Z',
    'M 258 250 V 218 C 258 206, 266 200, 274 196 C 282 200, 290 206, 290 218 V 250 Z',
  ],
  finials: [
    'M 202 28 C 194 28, 189 34, 189 41 C 189 48, 194 54, 202 54 C 205 54, 208 53, 210 51 C 205 52, 200 50, 198 46 C 195 42, 195 37, 198 34 C 200 31, 205 30, 210 31 C 208 29, 205 28, 202 28 Z',
    'M 76 38 C 70 38, 66 42, 66 47 C 66 52, 70 56, 76 56 C 78 56, 80 55, 82 54 C 78 54.5, 74 53, 72 50 C 70 47, 70 44, 72 41 C 74 39, 78 38.5, 82 39 C 80 38.3, 78 38, 76 38 Z',
    'M 326 38 C 320 38, 316 42, 316 47 C 316 52, 320 56, 326 56 C 328 56, 330 55, 332 54 C 328 54.5, 324 53, 322 50 C 320 47, 320 44, 322 41 C 324 39, 328 38.5, 332 39 C 330 38.3, 328 38, 326 38 Z',
    'M 136 48 L 138 54 L 144 56 L 138 58 L 136 64 L 134 58 L 128 56 L 134 54 Z',
    'M 264 48 L 266 54 L 272 56 L 266 58 L 264 64 L 262 58 L 256 56 L 262 54 Z',
    'M 40 66 L 42 71 L 47 73 L 42 75 L 40 80 L 38 75 L 33 73 L 38 71 Z',
    'M 360 66 L 362 71 L 367 73 L 362 75 L 360 80 L 358 75 L 353 73 L 358 71 Z',
  ],
};

export const COLOR_PALETTE = [
  { name: 'தங்கம்', hex: '#F59E0B' },
  { name: 'மரகதம்', hex: '#10B981' },
  { name: 'பச்சை நீலம்', hex: '#0D9488' },
  { name: 'வான நீலம்', hex: '#38BDF8' },
  { name: 'இரவு நீலம்', hex: '#1E3A8A' },
  { name: 'இளஞ்சிவப்பு', hex: '#F472B6' },
  { name: 'ஊதா', hex: '#A78BFA' },
  { name: 'இளம் கிரீம்', hex: '#FEF3C7' },
  { name: 'பவளம்', hex: '#FB7185' },
  { name: 'வெள்ளை', hex: '#FFFFFF' },
];
