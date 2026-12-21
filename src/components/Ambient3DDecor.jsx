const TWINKLE_STARS = [
  { id: 1, top: '16%', left: '16%', size: 16, z: 14, delay: '0s', color: '#FDE68A' },
  { id: 2, top: '24%', left: '78%', size: 14, z: 26, delay: '0.7s', color: '#F59E0B' },
  { id: 3, top: '68%', left: '22%', size: 12, z: 18, delay: '1.3s', color: '#B3FFF3' },
  { id: 4, top: '74%', left: '72%', size: 18, z: 32, delay: '0.4s', color: '#FDE68A' },
  { id: 5, top: '44%', left: '50%', size: 12, z: 10, delay: '1.8s', color: '#F59E0B' },
  { id: 6, top: '18%', left: '44%', size: 15, z: 28, delay: '1.0s', color: '#B3FFF3' },
];

function MiniLanternSvg({ accentColor = '#F59E0B' }) {
  return (
    <svg viewBox="0 0 64 96" className="w-full h-full drop-shadow-md" aria-hidden="true">
      <line x1="32" y1="0" x2="32" y2="18" stroke={accentColor} strokeWidth="2" strokeDasharray="3 2" />
      <circle cx="32" cy="20" r="3.5" fill="none" stroke={accentColor} strokeWidth="2" />
      <path d="M 20 34 C 20 26, 26 22, 32 20 C 38 22, 44 26, 44 34 Z" fill="#0D9488" stroke={accentColor} strokeWidth="1.5" />
      <rect x="16" y="34" width="32" height="4.5" rx="2" fill={accentColor} />
      <polygon points="18,38.5 46,38.5 49,68 15,68" fill="#FEF3C7" fillOpacity="0.88" stroke={accentColor} strokeWidth="2" />
      <path d="M 32 45 C 35 50, 36 55, 34.5 60 C 33.5 63, 30.5 63, 29.5 60 C 28 55, 29 50, 32 45 Z" fill="#F59E0B" />
      <rect x="15" y="68" width="34" height="4.5" rx="2" fill={accentColor} />
      <polygon points="20,72.5 44,72.5 38,82 26,82" fill="#0D9488" />
      <path d="M 32 82 L 35 88 L 32 94 L 29 88 Z" fill={accentColor} />
    </svg>
  );
}

export default function Ambient3DDecor({ variant = 'hero' }) {
  const isCelebration = variant === 'celebration';
  const baseOpacity = isCelebration ? 'opacity-90' : 'opacity-30 sm:opacity-35';
  const lanternOpacity = isCelebration ? 'opacity-95' : 'opacity-25 sm:opacity-35';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${baseOpacity}`}
      style={{ perspective: '900px', transformStyle: 'preserve-3d' }}
    >
      {/* Left Floating Islamic Lantern */}
      <div
        className={`ambient-3d-sway absolute -top-2 left-2 sm:left-6 w-11 h-16 sm:w-14 sm:h-20 ${lanternOpacity}`}
        style={{ transformOrigin: 'top center' }}
      >
        <MiniLanternSvg accentColor="#FDE68A" />
      </div>

      {/* Right Floating Islamic Lantern */}
      <div
        className={`ambient-3d-sway absolute -top-1 right-2 sm:right-6 w-10 h-14 sm:w-14 sm:h-20 ${lanternOpacity}`}
        style={{ animationDelay: '1.6s', transformOrigin: 'top center' }}
      >
        <MiniLanternSvg accentColor="#F59E0B" />
      </div>

      {/* Layered 3D Golden Crescent Moon */}
      <div
        className="ambient-3d-float absolute top-4 right-16 sm:right-28 w-12 h-12 sm:w-16 sm:h-16"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_6px_12px_rgba(245,158,11,0.35)]">
          <path
            d="M 34 10 C 20 10, 10 20, 10 33 C 10 46, 20 56, 34 56 C 40 56, 45 54, 49 50 C 42 52, 34 49, 29 44 C 22 37, 22 25, 29 18 C 34 13, 42 10, 49 12 C 45 10.5, 40 10, 34 10 Z"
            fill="#FDE68A"
            stroke="#F59E0B"
            strokeWidth="1.8"
          />
        </svg>
      </div>

      {/* Twinkling 8-Point Stars at Staggered translateZ Depths */}
      {TWINKLE_STARS.map((star) => (
        <div
          key={star.id}
          className="absolute"
          style={{
            top: star.top,
            left: star.left,
            width: `${star.size}px`,
            height: `${star.size}px`,
            transform: `translateZ(${star.z}px)`,
          }}
        >
          <svg
            viewBox="0 0 24 24"
            className="w-full h-full ambient-3d-twinkle"
            style={{ animationDelay: star.delay }}
          >
            <path
              d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7L12 2Z"
              fill={star.color}
            />
          </svg>
        </div>
      ))}
    </div>
  );
}
