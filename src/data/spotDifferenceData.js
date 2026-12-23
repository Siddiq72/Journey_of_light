export const IMAGE_1 = '/images/spot-mosque-1.jpg';
export const IMAGE_2 = '/images/spot-mosque-2.jpg';

// Adjust xPercent, yPercent, or radiusPercent if needed after placing cropped JPGs in public/images/
export const DIFFERENCES = [
  {
    id: 1,
    labelTamil: 'இடது மினாரா உச்சி (பிறை / நட்சத்திரம்)',
    xPercent: 18,
    yPercent: 14,
    radiusPercent: 7,
  },
  {
    id: 2,
    labelTamil: 'பெரிய குவிமாட உச்சி (பிறை இல்லை)',
    xPercent: 45,
    yPercent: 17,
    radiusPercent: 7,
  },
  {
    id: 3,
    labelTamil: 'வானில் பறவைகள் (3 / 2)',
    xPercent: 60,
    yPercent: 20,
    radiusPercent: 9,
  },
  {
    id: 4,
    labelTamil: 'சுவர் கடிகார முட்கள்',
    xPercent: 28,
    yPercent: 52,
    radiusPercent: 7,
  },
  {
    id: 5,
    labelTamil: 'பூனைக்குட்டி (உள்ளது / இல்லை)',
    xPercent: 34,
    yPercent: 78,
    radiusPercent: 9,
  },
  {
    id: 6,
    labelTamil: 'காலணிகள் (3 ஜோடி / 2 ஜோடி)',
    xPercent: 55,
    yPercent: 78,
    radiusPercent: 10,
  },
  {
    id: 7,
    labelTamil: 'சிறுவன் கையில் உள்ள புத்தகம் (பச்சை / நீலம்)',
    xPercent: 71,
    yPercent: 68,
    radiusPercent: 8,
  },
];

function createFallbackSceneSvg(variant) {
  const isFirst = variant === 1;

  // Coordinates aligned 1:1 with DIFFERENCES percentages on a 400x300 viewBox:
  // 1: (72, 42), 2: (180, 51), 3: (240, 60), 4: (112, 156), 5: (136, 234), 6: (220, 234), 7: (284, 204)
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="800" height="600">
  <defs>
    <linearGradient id="sky${variant}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#E0F2FE" />
      <stop offset="100%" stop-color="#FFFDF7" />
    </linearGradient>
  </defs>

  <!-- Sky & Courtyard -->
  <rect x="0" y="0" width="400" height="218" fill="url(#sky${variant})" />
  <rect x="0" y="218" width="400" height="82" fill="#FEF3C7" />
  <line x1="0" y1="218" x2="400" y2="218" stroke="#D97706" stroke-width="2" />

  <!-- Left Minaret (centered at x=72) -->
  <rect x="58" y="88" width="28" height="130" fill="#FFFDF7" stroke="#0F766E" stroke-width="2" />
  <rect x="52" y="114" width="40" height="8" rx="3" fill="#0D9488" />
  <path d="M 56 88 C 56 68 64 58 72 52 C 80 58 88 68 88 88 Z" fill="#0D9488" stroke="#0F766E" stroke-width="2" />

  <!-- Diff 1: Left Minaret Top (18%, 14%) => (72, 42) -->
  ${
    isFirst
      ? '<path d="M 75 34 A 8 8 0 1 0 75 49 A 6.5 7 0 0 1 75 34 Z" fill="#F59E0B" stroke="#B45309" stroke-width="1.2" />'
      : '<polygon points="72,33 74.8,39 81,39.8 76.5,44 77.6,50 72,47 66.4,50 67.5,44 63,39.8 69.2,39" fill="#F59E0B" stroke="#B45309" stroke-width="1.2" />'
  }

  <!-- Right Minaret -->
  <rect x="314" y="96" width="26" height="122" fill="#FFFDF7" stroke="#0F766E" stroke-width="2" />
  <rect x="308" y="122" width="38" height="8" rx="3" fill="#0D9488" />
  <path d="M 312 96 C 312 78 320 68 327 62 C 334 68 342 78 342 96 Z" fill="#0D9488" stroke="#0F766E" stroke-width="2" />
  <circle cx="327" cy="54" r="4.5" fill="#F59E0B" />

  <!-- Mosque Facade & Central Dome (centered at x=180) -->
  <rect x="86" y="128" width="228" height="90" fill="#FFFFFF" stroke="#0F766E" stroke-width="2" />
  <path d="M 124 128 C 120 92 148 70 180 60 C 212 70 240 92 236 128 Z" fill="#0D9488" stroke="#0F766E" stroke-width="2" />
  <rect x="122" y="122" width="116" height="10" rx="3" fill="#F59E0B" />

  <!-- Diff 2: Central Dome Crescent (45%, 17%) => (180, 51) -->
  ${
    isFirst
      ? '<line x1="180" y1="60" x2="180" y2="54" stroke="#B45309" stroke-width="2.5" /><path d="M 183 41 A 8 8 0 1 0 183 55 A 6.5 7 0 0 1 183 41 Z" fill="#F59E0B" stroke="#B45309" stroke-width="1.2" />'
      : '<circle cx="180" cy="57" r="3" fill="#0D9488" opacity="0.25" />'
  }

  <!-- Central Arch Doorway -->
  <path d="M 162 218 V 172 C 162 156 172 148 180 144 C 188 148 198 156 198 172 V 218 Z" fill="#FEF3C7" stroke="#D97706" stroke-width="2.5" />
  <path d="M 168 218 V 175 C 168 162 174 156 180 153 C 186 156 192 162 192 175 V 218 Z" fill="#92400E" />

  <!-- Diff 3: Birds in the Sky (60%, 20%) => (240, 60) -->
  <path d="M 222 56 Q 226 51 230 56 Q 234 51 238 56" fill="none" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round" />
  ${
    isFirst
      ? '<path d="M 234 65 Q 238 60 242 65 Q 246 60 250 65" fill="none" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round" />'
      : ''
  }
  <path d="M 248 53 Q 252 48 256 53 Q 260 48 264 53" fill="none" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round" />

  <!-- Diff 4: Wall Clock (28%, 52%) => (112, 156) -->
  <circle cx="112" cy="156" r="14" fill="#FFFDF7" stroke="#0F766E" stroke-width="2.5" />
  <circle cx="112" cy="156" r="2" fill="#1E293B" />
  ${
    isFirst
      ? '<line x1="112" y1="156" x2="112" y2="146" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round" /><line x1="112" y1="156" x2="120" y2="156" stroke="#EF4444" stroke-width="2" stroke-linecap="round" />'
      : '<line x1="112" y1="156" x2="104" y2="151" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round" /><line x1="112" y1="156" x2="112" y2="165" stroke="#EF4444" stroke-width="2" stroke-linecap="round" />'
  }

  <!-- Right Side Window -->
  <path d="M 232 184 V 156 C 232 148 238 144 242 142 C 246 144 252 148 252 156 V 184 Z" fill="#BAE6FD" stroke="#0F766E" stroke-width="2" />

  <!-- Diff 5: Cute Kitten on Left Courtyard (34%, 78%) => (136, 234) -->
  ${
    isFirst
      ? '<g><ellipse cx="136" cy="240" rx="11" ry="8" fill="#F59E0B" stroke="#92400E" stroke-width="1.5" /><circle cx="131" cy="229" r="7" fill="#FBBF24" stroke="#92400E" stroke-width="1.5" /><polygon points="125,224 127,217 131,222" fill="#F59E0B" stroke="#92400E" stroke-width="1.2" /><polygon points="133,222 136,217 138,224" fill="#F59E0B" stroke="#92400E" stroke-width="1.2" /><path d="M 147 240 Q 156 234 152 225" fill="none" stroke="#92400E" stroke-width="2.5" stroke-linecap="round" /></g>'
      : ''
  }

  <!-- Diff 6: Shoes near Entrance (55%, 78%) => (220, 234) -->
  <g>
    <!-- Pair 1 -->
    <ellipse cx="204" cy="234" rx="5" ry="3" fill="#0D9488" />
    <ellipse cx="204" cy="241" rx="5" ry="3" fill="#0D9488" />
    <!-- Pair 2 -->
    <ellipse cx="220" cy="234" rx="5" ry="3" fill="#EF4444" />
    <ellipse cx="220" cy="241" rx="5" ry="3" fill="#EF4444" />
    <!-- Pair 3 (only in Image 1) -->
    ${
      isFirst
        ? '<ellipse cx="236" cy="234" rx="5" ry="3" fill="#2563EB" /><ellipse cx="236" cy="241" rx="5" ry="3" fill="#2563EB" />'
        : ''
    }
  </g>

  <!-- Diff 7: Boy holding a Book (71%, 68%) => (284, 204) -->
  <g>
    <!-- Back-view child with kufi cap (respectful, no facial features) -->
    <rect x="262" y="198" width="18" height="32" rx="7" fill="#0D9488" stroke="#0F766E" stroke-width="1.5" />
    <circle cx="271" cy="187" r="9" fill="#FDE68A" stroke="#D97706" stroke-width="1.5" />
    <path d="M 263 185 C 263 177 279 177 279 185 Z" fill="#FFFFFF" stroke="#0F766E" stroke-width="1.5" />
    <!-- Book in hand centered around (284, 204) -->
    <rect x="276" y="196" width="17" height="16" rx="2.5" fill="${isFirst ? '#10B981' : '#2563EB'}" stroke="#1E293B" stroke-width="1.5" />
    <line x1="280" y1="201" x2="289" y2="201" stroke="#FFFFFF" stroke-width="1.5" />
    <line x1="280" y1="206" x2="288" y2="206" stroke="#FFFFFF" stroke-width="1.5" />
  </g>
</svg>`.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const FALLBACK_IMAGE_1 = createFallbackSceneSvg(1);
export const FALLBACK_IMAGE_2 = createFallbackSceneSvg(2);
