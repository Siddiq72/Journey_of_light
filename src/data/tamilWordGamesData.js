export const WORD_SEARCH_WORDS = [
  { id: 'kaba', word: 'கஃபா', tokens: ['க', 'ஃ', 'பா'], meaning: 'அல்லாஹ்வின் புனித இல்லம்' },
  { id: 'makkah', word: 'மக்கா', tokens: ['ம', 'க்', 'கா'], meaning: 'புனித நகரம்' },
  { id: 'subah', word: 'சுபஹ்', tokens: ['சு', 'ப', 'ஹ்'], meaning: 'அதிகாலைத் தொழுகை' },
  { id: 'tawheed', word: 'தவ்ஹீத்', tokens: ['த', 'வ்', 'ஹீ', 'த்'], meaning: 'ஏகத்துவக் கொள்கை' },
  { id: 'ramadan', word: 'றமளான்', tokens: ['ற', 'ம', 'ளா', 'ன்'], meaning: 'நோன்பு மாதம்' },
  { id: 'zakat', word: 'ஸகாத்', tokens: ['ஸ', 'கா', 'த்'], meaning: 'கட்டாயத் தர்மம்' },
  { id: 'nonbu', word: 'நோன்பு', tokens: ['நோ', 'ன்', 'பு'], meaning: 'பசித்திருந்து இறைவனை வணங்குதல்' },
  { id: 'adam', word: 'ஆதம்', tokens: ['ஆ', 'த', 'ம்'], meaning: 'முதல் நபி' },
  { id: 'nuh', word: 'நூஹ்', tokens: ['நூ', 'ஹ்'], meaning: 'கப்பல் கட்டிய நபி' },
  { id: 'madinah', word: 'மதீனா', tokens: ['ம', 'தீ', 'னா'], meaning: 'நபியின் நகரம்' },
];

export const TAMIL_FILLER_TOKENS = [
  'க', 'த', 'ம', 'ர', 'ல', 'ப', 'வ', 'ந', 'ட', 'ண',
  'ர்', 'ன்', 'ம்', 'க்', 'த்', 'ஹ்', 'சு', 'து', 'கொ', 'ஸ',
];

function shuffleList(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates an 8x8 Tamil grapheme Word Search grid placing all words
 * left-to-right (horizontal) or top-to-bottom (vertical) without broken overlaps.
 */
export function generateWordSearchGrid(words = WORD_SEARCH_WORDS, rows = 8, cols = 8) {
  const sortedWords = [...words].sort((a, b) => b.tokens.length - a.tokens.length);

  for (let attempt = 0; attempt < 60; attempt += 1) {
    const grid = Array.from({ length: rows }, () => Array(cols).fill(null));
    const placements = [];
    let allPlaced = true;

    // Slightly shuffle within same-length groups on each attempt
    const orderedWords = shuffleList(sortedWords).sort(
      (a, b) => b.tokens.length - a.tokens.length
    );

    for (const entry of orderedWords) {
      const len = entry.tokens.length;
      const candidates = [];

      // Horizontal candidates
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c <= cols - len; c += 1) {
          let fits = true;
          let overlaps = 0;
          for (let k = 0; k < len; k += 1) {
            const cell = grid[r][c + k];
            if (cell !== null && cell !== entry.tokens[k]) {
              fits = false;
              break;
            }
            if (cell === entry.tokens[k]) overlaps += 1;
          }
          if (fits) {
            candidates.push({ dir: 'H', r, c, overlaps });
          }
        }
      }

      // Vertical candidates
      for (let r = 0; r <= rows - len; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          let fits = true;
          let overlaps = 0;
          for (let k = 0; k < len; k += 1) {
            const cell = grid[r + k][c];
            if (cell !== null && cell !== entry.tokens[k]) {
              fits = false;
              break;
            }
            if (cell === entry.tokens[k]) overlaps += 1;
          }
          if (fits) {
            candidates.push({ dir: 'V', r, c, overlaps });
          }
        }
      }

      if (candidates.length === 0) {
        allPlaced = false;
        break;
      }

      // Pick randomly among valid candidates (preferring balanced H/V spread)
      const choice = candidates[Math.floor(Math.random() * candidates.length)];
      const cells = [];
      for (let k = 0; k < len; k += 1) {
        const rr = choice.dir === 'H' ? choice.r : choice.r + k;
        const cc = choice.dir === 'H' ? choice.c + k : choice.c;
        grid[rr][cc] = entry.tokens[k];
        cells.push({ r: rr, c: cc });
      }

      placements.push({
        id: entry.id,
        word: entry.word,
        tokens: entry.tokens,
        meaning: entry.meaning,
        dir: choice.dir,
        cells,
      });
    }

    if (allPlaced) {
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          if (grid[r][c] === null) {
            grid[r][c] =
              TAMIL_FILLER_TOKENS[Math.floor(Math.random() * TAMIL_FILLER_TOKENS.length)];
          }
        }
      }
      return { grid, placements };
    }
  }

  // Deterministic fallback layout guaranteed to fit all 10 words cleanly in 8x8
  const fallbackGrid = Array.from({ length: rows }, () => Array(cols).fill(null));
  const fallbackSpecs = [
    { id: 'tawheed', r: 0, c: 0, dir: 'H' },
    { id: 'ramadan', r: 1, c: 0, dir: 'H' },
    { id: 'kaba', r: 2, c: 0, dir: 'H' },
    { id: 'makkah', r: 3, c: 0, dir: 'H' },
    { id: 'subah', r: 4, c: 0, dir: 'H' },
    { id: 'zakat', r: 5, c: 0, dir: 'H' },
    { id: 'nonbu', r: 6, c: 0, dir: 'H' },
    { id: 'adam', r: 7, c: 0, dir: 'H' },
    { id: 'madinah', r: 0, c: 5, dir: 'V' },
    { id: 'nuh', r: 4, c: 5, dir: 'V' },
  ];

  const fallbackPlacements = fallbackSpecs.map((spec) => {
    const entry = words.find((w) => w.id === spec.id);
    const cells = [];
    for (let k = 0; k < entry.tokens.length; k += 1) {
      const rr = spec.dir === 'H' ? spec.r : spec.r + k;
      const cc = spec.dir === 'H' ? spec.c + k : spec.c;
      fallbackGrid[rr][cc] = entry.tokens[k];
      cells.push({ r: rr, c: cc });
    }
    return { ...entry, dir: spec.dir, cells };
  });

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (fallbackGrid[r][c] === null) {
        fallbackGrid[r][c] =
          TAMIL_FILLER_TOKENS[(r * cols + c) % TAMIL_FILLER_TOKENS.length];
      }
    }
  }

  return { grid: fallbackGrid, placements: fallbackPlacements };
}

export const WORD_SCRAMBLE_ITEMS = [
  { id: 1, answer: 'முஹம்மத்', tokens: ['மு', 'ஹ', 'ம்', 'ம', 'த்'], clue: 'இறுதி நபி' },
  {
    id: 2,
    answer: 'அல்ஹம்துலில்லாஹ்',
    tokens: ['அ', 'ல்', 'ஹ', 'ம்', 'து', 'லி', 'ல்', 'லா', 'ஹ்'],
    clue: 'எல்லாப் புகழும் அல்லாஹ்வுக்கே',
  },
  { id: 3, answer: 'ஜிப்ரீல்', tokens: ['ஜி', 'ப்', 'ரீ', 'ல்'], clue: 'வஹீ கொண்டு வந்த வானவர்' },
  { id: 4, answer: 'மஸ்ஜித்', tokens: ['ம', 'ஸ்', 'ஜி', 'த்'], clue: 'இறைவனை வணங்கும் இடம்' },
  { id: 5, answer: 'குர்ஆன்', tokens: ['கு', 'ர்', 'ஆ', 'ன்'], clue: 'நமது புனித வேதம்' },
  { id: 6, answer: 'ஸலாம்', tokens: ['ஸ', 'லா', 'ம்'], clue: 'முஸ்லிம்களின் முகமன்' },
  { id: 7, answer: 'அஸர்', tokens: ['அ', 'ஸ', 'ர்'], clue: 'மாலை நேரத் தொழுகை' },
  { id: 8, answer: 'இப்ராஹீம்', tokens: ['இ', 'ப்', 'ரா', 'ஹீ', 'ம்'], clue: 'கஃபாவை கட்டிய நபி' },
];
