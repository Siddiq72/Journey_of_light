export default function LanternIllustration({ ariaLabel }) {
  return (
    <div
      role="img"
      aria-label={ariaLabel}
      className="relative w-full aspect-[4/3] overflow-hidden rounded-lg bg-surface-container-low select-none"
    >
      <svg
        viewBox="0 0 320 240"
        className="w-full h-full block"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Soft cream & warm golden glow backdrop */}
          <radialGradient id="lantern-aura" cx="50%" cy="54%" r="48%">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.8" />
            <stop offset="38%" stopColor="#F59E0B" stopOpacity="0.22" />
            <stop offset="72%" stopColor="#0D9488" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#FFFDF7" stopOpacity="0" />
          </radialGradient>

          {/* Glowing lantern inner flame glass */}
          <radialGradient id="lantern-core-glow" cx="50%" cy="52%" r="50%">
            <stop offset="0%" stopColor="#FFFDF7" />
            <stop offset="45%" stopColor="#FDE68A" />
            <stop offset="100%" stopColor="#F59E0B" />
          </radialGradient>

          {/* Metallic gold gradient for Fanoos frame */}
          <linearGradient id="lantern-gold-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>

          {/* Subtle emerald accent gradient */}
          <linearGradient id="lantern-emerald-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0D9488" />
            <stop offset="100%" stopColor="#006A61" />
          </linearGradient>
        </defs>

        {/* Cream Canvas */}
        <rect x="0" y="0" width="320" height="240" fill="#FFFDF7" />

        {/* Subtle geometric star background watermark */}
        <g transform="translate(160, 128)" opacity="0.12">
          <rect x="-56" y="-56" width="112" height="112" rx="6" fill="none" stroke="#0D9488" strokeWidth="1.4" />
          <rect
            x="-56"
            y="-56"
            width="112"
            height="112"
            rx="6"
            fill="none"
            stroke="#0D9488"
            strokeWidth="1.4"
            transform="rotate(45)"
          />
          <circle cx="0" cy="0" r="34" fill="none" stroke="#F59E0B" strokeWidth="1.2" />
        </g>

        {/* Soft Radial Light Aura */}
        <circle cx="160" cy="128" r="112" fill="url(#lantern-aura)" />

        {/* Soft Radial Light Rays */}
        <g stroke="#F59E0B" strokeLinecap="round" opacity="0.28">
          <line x1="160" y1="54" x2="160" y2="38" strokeWidth="2" />
          <line x1="92" y1="90" x2="72" y2="76" strokeWidth="2" />
          <line x1="228" y1="90" x2="248" y2="76" strokeWidth="2" />
          <line x1="82" y1="132" x2="58" y2="132" strokeWidth="2" />
          <line x1="238" y1="132" x2="262" y2="132" strokeWidth="2" />
          <line x1="94" y1="170" x2="74" y2="184" strokeWidth="2" />
          <line x1="226" y1="170" x2="246" y2="184" strokeWidth="2" />
        </g>

        {/* Left Flanking Emerald Crescent & Twinkling 8-Point Stars */}
        <g>
          <path
            d="M 68 88 C 56 88, 46 98, 46 110 C 46 122, 56 132, 68 132 C 73 132, 77.6 130.2, 81 127.3 C 75.3 128.8, 69 127, 64.8 122.8 C 59.3 117.3, 59.3 108.3, 64.8 102.8 C 69 98.6, 75.3 96.8, 81 98.3 C 77.6 95.4, 73 88, 68 88 Z"
            fill="url(#lantern-emerald-grad)"
            opacity="0.88"
          />
          {/* Twinkling 8-point stars (Left) */}
          <path d="M 88 52 L 90.5 59 L 97.5 61.5 L 90.5 64 L 88 71 L 85.5 64 L 78.5 61.5 L 85.5 59 Z" fill="#F59E0B" />
          <path d="M 52 158 L 54 163.5 L 59.5 165.5 L 54 167.5 L 52 173 L 50 167.5 L 44.5 165.5 L 50 163.5 Z" fill="#0D9488" opacity="0.8" />
          <circle cx="94" cy="176" r="2.8" fill="#F59E0B" opacity="0.7" />
        </g>

        {/* Right Flanking Emerald Crescent & Twinkling 8-Point Stars */}
        <g>
          <path
            d="M 252 88 C 264 88, 274 98, 274 110 C 274 122, 264 132, 252 132 C 247 132, 242.4 130.2, 239 127.3 C 244.7 128.8, 251 127, 255.2 122.8 C 260.7 117.3, 260.7 108.3, 255.2 102.8 C 251 98.6, 244.7 96.8, 239 98.3 C 242.4 95.4, 247 88, 252 88 Z"
            fill="url(#lantern-emerald-grad)"
            opacity="0.88"
          />
          {/* Twinkling 8-point stars (Right) */}
          <path d="M 232 52 L 234.5 59 L 241.5 61.5 L 234.5 64 L 232 71 L 229.5 64 L 222.5 61.5 L 229.5 59 Z" fill="#F59E0B" />
          <path d="M 268 158 L 270 163.5 L 275.5 165.5 L 270 167.5 L 268 173 L 266 167.5 L 260.5 165.5 L 266 163.5 Z" fill="#0D9488" opacity="0.8" />
          <circle cx="226" cy="176" r="2.8" fill="#F59E0B" opacity="0.7" />
        </g>

        {/* Hanging Golden-Amber Fanoos (Islamic Geometric Lantern) */}
        <g>
          {/* Suspension Chain */}
          <line x1="160" y1="0" x2="160" y2="38" stroke="#B45309" strokeWidth="2.4" strokeDasharray="4 3" />
          <circle cx="160" cy="40" r="5" fill="none" stroke="url(#lantern-gold-grad)" strokeWidth="2.5" />

          {/* Ornate Dome Cap */}
          <path
            d="M 134 80 C 134 62, 146 50, 160 44 C 174 50, 186 62, 186 80 Z"
            fill="url(#lantern-gold-grad)"
            stroke="#92400E"
            strokeWidth="1.2"
          />
          {/* Emerald Dome Jewel Accent */}
          <path d="M 160 56 L 164 63 L 160 70 L 156 63 Z" fill="#0D9488" stroke="#FDE68A" strokeWidth="0.9" />

          {/* Upper Crown Rim */}
          <rect x="122" y="79" width="76" height="9" rx="4.5" fill="url(#lantern-gold-grad)" stroke="#92400E" strokeWidth="1" />

          {/* Lantern Faceted Body & Glowing Glass Panes */}
          <polygon
            points="126,88 194,88 202,158 118,158"
            fill="url(#lantern-core-glow)"
            stroke="#B45309"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Side Facets for 3D Lantern Depth */}
          <polygon points="126,88 142,88 136,158 118,158" fill="#F59E0B" fillOpacity="0.28" />
          <polygon points="194,88 178,88 184,158 202,158" fill="#D97706" fillOpacity="0.28" />

          {/* Vertical Structural Gold Ribs */}
          <line x1="142" y1="88" x2="136" y2="158" stroke="#B45309" strokeWidth="2" />
          <line x1="178" y1="88" x2="184" y2="158" stroke="#B45309" strokeWidth="2" />

          {/* Delicate Geometric Filigree Arch & Star on Center Glass Pane */}
          <path
            d="M 144 156 L 144 114 C 144 104, 152 98, 160 94 C 168 98, 176 104, 176 114 L 176 156"
            fill="none"
            stroke="#006A61"
            strokeOpacity="0.55"
            strokeWidth="1.6"
          />
          {/* Glowing Flame / Inner Star */}
          <path
            d="M 160 112 C 165 120, 168 126, 166 134 C 164.5 139, 155.5 139, 154 134 C 152 126, 155 120, 160 112 Z"
            fill="#FFFDF7"
            stroke="#F59E0B"
            strokeWidth="1.2"
          />

          {/* Lower Base Rim */}
          <rect x="115" y="158" width="90" height="9" rx="4.5" fill="url(#lantern-gold-grad)" stroke="#92400E" strokeWidth="1" />

          {/* Tapered Pedestal Base & Finial */}
          <polygon
            points="126,167 194,167 178,186 142,186"
            fill="url(#lantern-emerald-grad)"
            stroke="#006A61"
            strokeWidth="1.2"
          />
          <rect x="148" y="186" width="24" height="6" rx="3" fill="url(#lantern-gold-grad)" />
          <path d="M 160 192 L 165 202 L 160 212 L 155 202 Z" fill="url(#lantern-gold-grad)" />
        </g>
      </svg>
    </div>
  );
}
