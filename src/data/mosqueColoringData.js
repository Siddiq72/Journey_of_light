export const MOSQUE_COLOR_PALETTE = [
  { id: 'gold', name: 'பொன்னிறம்', english: 'Gold', hex: '#F59E0B' },
  { id: 'amber', name: 'மஞ்சள்', english: 'Amber', hex: '#FBBF24' },
  { id: 'emerald', name: 'மரகத பச்சை', english: 'Emerald', hex: '#10B981' },
  { id: 'teal', name: 'நீலப்பச்சை', english: 'Teal', hex: '#0D9488' },
  { id: 'sky-blue', name: 'வான் நீலம்', english: 'Sky Blue', hex: '#38BDF8' },
  { id: 'royal-blue', name: 'அடர் நீலம்', english: 'Royal Blue', hex: '#2563EB' },
  { id: 'night-indigo', name: 'இரவு நீலம்', english: 'Night Indigo', hex: '#1E3A8A' },
  { id: 'soft-pink', name: 'இளஞ்சிவப்பு', english: 'Soft Pink', hex: '#F472B6' },
  { id: 'coral', name: 'பவள நிறம்', english: 'Coral', hex: '#FB7185' },
  { id: 'lavender', name: 'ஊதா', english: 'Lavender', hex: '#A78BFA' },
  { id: 'warm-cream', name: 'வெளிர் மஞ்சள்', english: 'Warm Cream', hex: '#FEF3C7' },
  { id: 'pure-white', name: 'வெள்ளை', english: 'Pure White', hex: '#FFFFFF' },
];

export const INITIAL_MOSQUE_COLORS = {
  sky: '#FFFFFF',
  crescentMoon: '#FFFFFF',
  stars: '#FFFFFF',
  clouds: '#FFFFFF',
  leftMinaretBody: '#FFFFFF',
  leftMinaretDome: '#FFFFFF',
  rightMinaretBody: '#FFFFFF',
  rightMinaretDome: '#FFFFFF',
  centralDome: '#FFFFFF',
  leftSideDome: '#FFFFFF',
  rightSideDome: '#FFFFFF',
  finials: '#FFFFFF',
  mainFacade: '#FFFFFF',
  leftWall: '#FFFFFF',
  rightWall: '#FFFFFF',
  archFrame: '#FFFFFF',
  openDoors: '#FFFFFF',
  sideWindows: '#FFFFFF',
  leftTree: '#FFFFFF',
  rightTree: '#FFFFFF',
  bushes: '#FFFFFF',
  groundPath: '#FFFFFF',
};

export const HARMONIOUS_THEME_COLORS = {
  sky: '#38BDF8',
  crescentMoon: '#FBBF24',
  stars: '#FEF3C7',
  clouds: '#FFFFFF',
  leftMinaretBody: '#FEF3C7',
  leftMinaretDome: '#0D9488',
  rightMinaretBody: '#FEF3C7',
  rightMinaretDome: '#0D9488',
  centralDome: '#F59E0B',
  leftSideDome: '#10B981',
  rightSideDome: '#10B981',
  finials: '#FBBF24',
  mainFacade: '#FFFFFF',
  leftWall: '#FEF3C7',
  rightWall: '#FEF3C7',
  archFrame: '#0D9488',
  openDoors: '#F59E0B',
  sideWindows: '#38BDF8',
  leftTree: '#10B981',
  rightTree: '#10B981',
  bushes: '#0D9488',
  groundPath: '#FEF3C7',
};

/**
 * Symmetrical black-outlined Mosque coloring regions inside viewBox="0 0 400 400".
 * Ordered back-to-front so every architectural layer renders cleanly with zero bleed.
 */
export const MOSQUE_SVG_REGIONS = [
  {
    key: 'sky',
    label: 'வானம்',
    paths: ['M 0 0 H 400 V 334 H 0 Z'],
  },
  {
    key: 'clouds',
    label: 'மேகங்கள்',
    paths: [
      'M 28 68 H 88 C 95 68 100 63 100 57 C 100 51 95 46 89 46 C 87 38 79 33 71 35 C 66 28 55 29 50 37 C 43 36 37 41 37 48 C 29 48 23 53 23 59 C 23 64 25 68 28 68 Z',
      'M 312 72 H 372 C 379 72 384 67 384 61 C 384 55 379 50 373 50 C 371 42 363 37 355 39 C 350 32 339 33 334 41 C 327 40 321 45 321 52 C 313 52 307 57 307 63 C 307 68 309 72 312 72 Z',
    ],
  },
  {
    key: 'crescentMoon',
    label: 'பிறை நிலா',
    paths: ['M 148 31 A 20 20 0 1 0 148 65 A 17 19 0 0 1 148 31 Z'],
  },
  {
    key: 'stars',
    label: 'நட்சத்திரங்கள்',
    paths: [
      'M 176 32 L 178.9 38.1 L 185.6 39 L 180.7 43.7 L 181.9 50.4 L 176 47.2 L 170.1 50.4 L 171.3 43.7 L 166.4 39 L 173.1 38.1 Z',
      'M 258 34 L 261.2 40.6 L 268.5 41.6 L 263.2 46.7 L 264.5 54 L 258 50.5 L 251.5 54 L 252.8 46.7 L 247.5 41.6 L 254.8 40.6 Z',
      'M 284 64 L 286.4 69 L 292 69.8 L 287.9 73.7 L 288.9 79.3 L 284 76.7 L 279.1 79.3 L 280.1 73.7 L 276 69.8 L 281.6 69 Z',
    ],
  },
  {
    key: 'leftMinaretDome',
    label: 'இடது மினாரா குவிமாடம்',
    paths: ['M 64 154 C 60 134 68 122 78 114 C 88 122 96 134 92 154 Z'],
  },
  {
    key: 'rightMinaretDome',
    label: 'வலது மினாரா குவிமாடம்',
    paths: ['M 308 154 C 304 134 312 122 322 114 C 332 122 340 134 336 154 Z'],
  },
  {
    key: 'leftMinaretBody',
    label: 'இடது மினாரா',
    paths: [
      'M 66 154 H 90 V 192 H 66 Z',
      'M 60 192 H 96 V 202 H 60 Z',
      'M 66 202 H 90 V 252 H 66 Z',
      'M 62 252 H 94 V 260 H 62 Z',
      'M 65 260 H 91 V 334 H 65 Z',
    ],
  },
  {
    key: 'rightMinaretBody',
    label: 'வலது மினாரா',
    paths: [
      'M 310 154 H 334 V 192 H 310 Z',
      'M 304 192 H 340 V 202 H 304 Z',
      'M 310 202 H 334 V 252 H 310 Z',
      'M 306 252 H 338 V 260 H 306 Z',
      'M 309 260 H 335 V 334 H 309 Z',
    ],
  },
  {
    key: 'leftSideDome',
    label: 'இடது பக்க குவிமாடம்',
    paths: ['M 96 224 C 93 204 102 190 113.5 182 C 125 190 134 204 131 224 Z'],
  },
  {
    key: 'rightSideDome',
    label: 'வலது பக்க குவிமாடம்',
    paths: ['M 269 224 C 266 204 275 190 286.5 182 C 298 190 307 204 304 224 Z'],
  },
  {
    key: 'centralDome',
    label: 'மையக் குவிமாடம்',
    paths: [
      'M 142 190 C 134 152 160 120 200 100 C 240 120 266 152 258 190 Z',
      'M 140 190 H 260 V 204 H 140 Z',
    ],
  },
  {
    key: 'finials',
    label: 'கலசம் & பிறைகள்',
    paths: [
      // Central dome finial (spire + orb + crescent)
      'M 198 100 V 88 H 202 V 100 Z',
      'M 200 84 m -4.5 0 a 4.5 4.5 0 1 0 9 0 a 4.5 4.5 0 1 0 -9 0',
      'M 204 64 A 9 9 0 1 0 204 79 A 7 8 0 0 1 204 64 Z',
      // Left minaret finial
      'M 76.5 114 V 104 H 79.5 V 114 Z',
      'M 78 100.5 m -3.5 0 a 3.5 3.5 0 1 0 7 0 a 3.5 3.5 0 1 0 -7 0',
      'M 81 86 A 6.5 6.5 0 1 0 81 96.5 A 5 5.5 0 0 1 81 86 Z',
      // Right minaret finial
      'M 320.5 114 V 104 H 323.5 V 114 Z',
      'M 322 100.5 m -3.5 0 a 3.5 3.5 0 1 0 7 0 a 3.5 3.5 0 1 0 -7 0',
      'M 325 86 A 6.5 6.5 0 1 0 325 96.5 A 5 5.5 0 0 1 325 86 Z',
      // Side dome finials
      'M 112 182 V 172 H 115 V 182 Z',
      'M 113.5 168 m -4 0 a 4 4 0 1 0 8 0 a 4 4 0 1 0 -8 0',
      'M 285 182 V 172 H 288 V 182 Z',
      'M 286.5 168 m -4 0 a 4 4 0 1 0 8 0 a 4 4 0 1 0 -8 0',
    ],
  },
  {
    key: 'leftWall',
    label: 'இடது சுவர்',
    paths: [
      'M 91 224 H 136 V 234 H 91 Z',
      'M 91 234 H 136 V 334 H 91 Z',
    ],
  },
  {
    key: 'rightWall',
    label: 'வலது சுவர்',
    paths: [
      'M 264 224 H 309 V 234 H 264 Z',
      'M 264 234 H 309 V 334 H 264 Z',
    ],
  },
  {
    key: 'mainFacade',
    label: 'முதன்மை முகப்பு',
    paths: [
      'M 132 204 H 268 V 216 H 132 Z',
      'M 136 216 H 264 V 334 H 136 Z',
    ],
  },
  {
    key: 'archFrame',
    label: 'நுழைவு வளைவு',
    paths: [
      'M 162 334 V 270 C 162 246 182 232 200 224 C 218 232 238 246 238 270 V 334 H 226 V 272 C 226 254 212 242 200 236 C 188 242 174 254 174 272 V 334 Z',
    ],
  },
  {
    key: 'openDoors',
    label: 'திறந்த கதவுகள்',
    paths: [
      // Inner arched threshold backdrop
      'M 174 334 V 272 C 174 254 188 242 200 236 C 212 242 226 254 226 272 V 334 Z',
      // Left and right open door panels angled inward
      'M 174 334 V 272 L 188 278 V 334 Z',
      'M 226 334 V 272 L 212 278 V 334 Z',
    ],
  },
  {
    key: 'sideWindows',
    label: 'ஜன்னல்கள்',
    paths: [
      // Left and right wall arched windows
      'M 105 304 V 272 C 105 262 113.5 256 113.5 256 C 113.5 256 122 262 122 272 V 304 Z',
      'M 278 304 V 272 C 278 262 286.5 256 286.5 256 C 286.5 256 295 262 295 272 V 304 Z',
      // Left minaret windows
      'M 73 182 V 168 C 73 163 78 160 78 160 C 78 160 83 163 83 168 V 182 Z',
      'M 73 240 V 222 C 73 216 78 213 78 213 C 78 213 83 216 83 222 V 240 Z',
      // Right minaret windows
      'M 317 182 V 168 C 317 163 322 160 322 160 C 322 160 327 163 327 168 V 182 Z',
      'M 317 240 V 222 C 317 216 322 213 322 213 C 322 213 327 216 327 222 V 240 Z',
    ],
  },
  {
    key: 'leftTree',
    label: 'இடது மரம்',
    paths: [
      'M 30 294 H 38 V 334 H 30 Z',
      'M 24 296 C 12 294 10 276 18 266 C 14 252 24 236 35 236 C 46 236 56 250 52 264 C 60 274 56 294 42 296 Z',
    ],
  },
  {
    key: 'rightTree',
    label: 'வலது மரம்',
    paths: [
      'M 362 294 H 370 V 334 H 362 Z',
      'M 358 296 C 344 294 340 274 348 264 C 344 250 354 236 365 236 C 376 236 386 252 382 266 C 390 276 388 294 376 296 Z',
    ],
  },
  {
    key: 'bushes',
    label: 'செடிகள்',
    paths: [
      'M 42 334 C 40 322 48 314 56 318 C 60 308 74 308 78 318 C 86 315 91 324 88 334 Z',
      'M 312 334 C 309 324 314 315 322 318 C 326 308 340 308 344 318 C 352 314 360 322 358 334 Z',
    ],
  },
  {
    key: 'groundPath',
    label: 'தரை & நடைபாதை',
    paths: [
      'M 0 334 H 400 V 400 H 0 Z',
      'M 154 346 H 246 L 284 400 H 116 Z',
      'M 152 334 H 248 V 346 H 152 Z',
    ],
  },
];
