import { useCallback, useMemo, useRef, useState } from 'react';
import { useAppState } from '../context/AppContext';
import {
  HARMONIOUS_THEME_COLORS,
  INITIAL_MOSQUE_COLORS,
  MOSQUE_COLOR_PALETTE,
  MOSQUE_SVG_REGIONS,
} from '../data/mosqueColoringData';
import { useAudio } from '../hooks/useAudio';

export function MosqueColoringThumbnail() {
  return (
    <svg
      viewBox="0 0 320 240"
      className="w-full h-full block bg-surface-container-low"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="320" height="240" fill="#FFFDF7" />
      <circle cx="160" cy="120" r="96" fill="#E6FAF6" />

      {/* Mini Mosque Illustration */}
      <g stroke="#1F2937" strokeWidth="2.4" strokeLinejoin="round">
        <rect x="74" y="106" width="18" height="94" fill="#FEF3C7" />
        <path d="M 73 106 C 72 90 78 82 83 76 C 88 82 94 90 93 106 Z" fill="#0D9488" />
        <rect x="228" y="106" width="18" height="94" fill="#FEF3C7" />
        <path d="M 227 106 C 226 90 232 82 237 76 C 242 82 248 90 247 106 Z" fill="#0D9488" />

        <rect x="92" y="128" width="136" height="72" fill="#FFFFFF" />
        <path d="M 118 128 C 114 96 136 76 160 62 C 184 76 206 96 202 128 Z" fill="#F59E0B" />
        <path d="M 140 200 V 162 C 140 148 150 140 160 136 C 170 140 180 148 180 162 V 200 Z" fill="#10B981" />
      </g>

      {/* Paintbrush Accent */}
      <g transform="translate(226, 44) rotate(24)">
        <rect x="0" y="16" width="10" height="44" rx="4" fill="#0D9488" stroke="#1F2937" strokeWidth="2" />
        <rect x="1" y="10" width="8" height="8" fill="#E5E7EB" stroke="#1F2937" strokeWidth="1.8" />
        <path d="M 1 10 C 1 2 5 0 9 2 C 11 5 10 8 9 10 Z" fill="#F59E0B" stroke="#1F2937" strokeWidth="1.8" />
      </g>
    </svg>
  );
}

export default function MosqueColoringGame() {
  const { addStars } = useAppState();
  const { playSfx } = useAudio();

  const [regionColors, setRegionColors] = useState(INITIAL_MOSQUE_COLORS);
  const [history, setHistory] = useState([]);
  const [activeColor, setActiveColor] = useState(MOSQUE_COLOR_PALETTE[0].hex);
  const [manualPaintedKeys, setManualPaintedKeys] = useState(() => new Set());
  const [starsAwarded, setStarsAwarded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState(
    'கீழே உள்ள வண்ணத்தைத் தேர்ந்தெடுத்து பள்ளிவாசலின் பகுதிகளைத் தொட்டு வண்ணம் தீட்டுங்கள்!'
  );

  const svgRef = useRef(null);
  const starsAwardedRef = useRef(false);

  const activeSwatch = useMemo(
    () => MOSQUE_COLOR_PALETTE.find((swatch) => swatch.hex === activeColor) || MOSQUE_COLOR_PALETTE[0],
    [activeColor]
  );

  const coloredRegionCount = useMemo(
    () => Object.values(regionColors).filter((hex) => hex !== '#FFFFFF').length,
    [regionColors]
  );

  const awardSessionStars = useCallback(
    (reasonText) => {
      if (starsAwardedRef.current) return false;
      starsAwardedRef.current = true;
      setStarsAwarded(true);
      addStars(5);
      playSfx('star');
      setFeedback(reasonText);
      return true;
    },
    [addStars, playSfx]
  );

  const handleRegionTap = (region) => {
    const currentHex = regionColors[region.key] || '#FFFFFF';
    if (currentHex === activeColor) {
      playSfx('tap');
      setFeedback(`${region.label} ஏற்கனவே ${activeSwatch.name} நிறத்தில் உள்ளது!`);
      return;
    }

    setHistory((prev) => [...prev.slice(-29), regionColors]);
    setRegionColors((prev) => ({
      ...prev,
      [region.key]: activeColor,
    }));

    const nextManualSet = new Set(manualPaintedKeys);
    if (activeColor !== '#FFFFFF') {
      nextManualSet.add(region.key);
    } else {
      nextManualSet.delete(region.key);
    }
    setManualPaintedKeys(nextManualSet);

    if (nextManualSet.size >= 8 && !starsAwardedRef.current) {
      awardSessionStars(
        `மாஷா அல்லாஹ்! 8 பகுதிகளுக்கு வண்ணம் தீட்டி +5 நட்சத்திரங்கள் பெற்றீர்கள்! தொடர்ந்து வண்ணம் தீட்டி சேமியுங்கள்!`
      );
      return;
    }

    playSfx('tap');
    setFeedback(`${region.label} — ${activeSwatch.name} வண்ணம் தீட்டப்பட்டது!`);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    playSfx('tap');
    const previousColors = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setRegionColors(previousColors);
    setFeedback('கடைசி மாற்றம் பின்செல்லப்பட்டது!');
  };

  const handleClearAll = () => {
    const hasAnyColor = Object.values(regionColors).some((hex) => hex !== '#FFFFFF');
    if (!hasAnyColor) {
      playSfx('tap');
      setFeedback('அனைத்து பகுதிகளும் ஏற்கனவே வெள்ளையாக உள்ளன!');
      return;
    }
    playSfx('tap');
    setHistory((prev) => [...prev.slice(-29), regionColors]);
    setRegionColors(INITIAL_MOSQUE_COLORS);
    setManualPaintedKeys(new Set());
    setFeedback('வண்ணங்கள் அனைத்தும் அழிக்கப்பட்டன — மீண்டும் வண்ணம் தீட்டுங்கள்!');
  };

  const handleAutoTheme = () => {
    playSfx('correct');
    setHistory((prev) => [...prev.slice(-29), regionColors]);
    setRegionColors(HARMONIOUS_THEME_COLORS);
    setFeedback('அழகிய மரகதப் பச்சை & பொன்னிற வண்ணம் தானாக நிரப்பப்பட்டது! மாற்றவோ சேமிக்கவோ செய்யலாம்.');
  };

  const handleSavePng = () => {
    const svgElement = svgRef.current;
    if (!svgElement || isSaving) return;

    setIsSaving(true);
    try {
      const clonedSvg = svgElement.cloneNode(true);
      clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      clonedSvg.setAttribute('width', '800');
      clonedSvg.setAttribute('height', '800');

      const serialized = new XMLSerializer().serializeToString(clonedSvg);
      const svgBlob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
      const blobUrl = URL.createObjectURL(svgBlob);

      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 800;
          canvas.height = 800;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            const pngUrl = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = pngUrl;
            link.download = 'mosque-coloring.png';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            if (!starsAwardedRef.current) {
              awardSessionStars(
                'பள்ளிவாசல் படம் PNG ஆகச் சேமிக்கப்பட்டது! +5 நட்சத்திரங்கள் பெற்றீர்கள்!'
              );
            } else {
              playSfx('correct');
              setFeedback('உங்கள் வண்ணப் பள்ளிவாசல் படம் PNG ஆகச் சேமிக்கப்பட்டது!');
            }
          }
        } finally {
          URL.revokeObjectURL(blobUrl);
          setIsSaving(false);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(blobUrl);
        setIsSaving(false);
        playSfx('wrong');
        setFeedback('படத்தைச் சேமிப்பதில் சிக்கல் ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.');
      };
      img.src = blobUrl;
    } catch {
      setIsSaving(false);
      playSfx('wrong');
      setFeedback('படத்தைச் சேமிப்பதில் சிக்கல் ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.');
    }
  };

  return (
    <section
      lang="ta"
      className="w-full max-w-4xl flex flex-col gap-gutter-md font-['Noto_Sans_Tamil']"
    >
      {/* Crisp Main Coloring Book Card */}
      <div className="w-full bg-white/95 border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl p-gutter-md sm:p-gutter-xl shadow-[0_14px_34px_-8px_rgba(13,148,136,0.16)] flex flex-col gap-gutter-md">
        {/* Title Row */}
        <div className="w-full rounded-xl bg-primary text-on-primary px-gutter-md sm:px-gutter-lg py-gutter-md shadow-[0_10px_24px_-8px_rgba(13,148,136,0.3)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm">
          <div>
            <h2 className="font-tamil text-[20px] sm:text-[24px] font-bold leading-snug">
              பள்ளிவாசல் வண்ணம் தீட்டுவோம்
            </h2>
            <p className="text-[12px] sm:text-[13px] font-bold tracking-widest uppercase text-amber-200 mt-0.5">
              MOSQUE
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 bg-white/15 text-white px-3 py-1.5 rounded-full text-label-sm font-bold tabular-nums">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                palette
              </span>
              <span>
                {coloredRegionCount} / {MOSQUE_SVG_REGIONS.length} பகுதிகள்
              </span>
            </span>

            {starsAwarded && (
              <span className="inline-flex items-center gap-1 bg-secondary text-on-secondary px-3 py-1.5 rounded-full text-label-sm font-bold shadow-[0_3px_0_#CA8100]">
                <span
                  className="material-symbols-outlined text-[16px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  star
                </span>
                <span>+5 நட்சத்திரம்!</span>
              </span>
            )}
          </div>
        </div>

        {/* SVG Coloring Canvas */}
        <div className="w-full max-w-[440px] mx-auto aspect-square rounded-2xl overflow-hidden border-2 border-outline-variant bg-white shadow-inner">
          <svg
            ref={svgRef}
            viewBox="0 0 400 400"
            className="w-full h-full block select-none touch-manipulation"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="பள்ளிவாசல் வண்ணம் தீட்டும் படம்"
          >
            {MOSQUE_SVG_REGIONS.map((region) => {
              const fillColor = regionColors[region.key] || '#FFFFFF';
              return (
                <g
                  key={region.key}
                  onClick={() => handleRegionTap(region)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${region.label} வண்ணம் தீட்டு`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleRegionTap(region);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  {region.paths.map((d, idx) => (
                    <path
                      key={`${region.key}-${idx}`}
                      d={d}
                      fill={fillColor}
                      stroke="#1F2937"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ))}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Status / Feedback Pill */}
        <div className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-gutter-md py-2.5 flex items-center justify-center gap-2 text-center">
          <span
            className="w-4 h-4 rounded-full border border-slate-400 shrink-0"
            style={{ backgroundColor: activeColor }}
            aria-hidden="true"
          />
          <p className="font-tamil text-[14px] sm:text-[15px] font-semibold text-on-surface">
            {feedback}
          </p>
        </div>

        {/* 12-Color Palette Bar */}
        <div className="w-full flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="font-tamil text-[14px] font-bold text-on-surface">
              வண்ணப் பலகை:
            </span>
            <span className="font-tamil text-[13px] font-semibold text-on-surface-variant">
              தேர்ந்தெடுத்தது: {activeSwatch.name}
            </span>
          </div>

          <div
            className="grid grid-cols-6 sm:grid-cols-12 gap-2.5 justify-items-center bg-surface-container-low border border-outline-variant rounded-2xl p-3"
            role="radiogroup"
            aria-label="வண்ணங்களைத் தேர்ந்தெடுக்கவும்"
          >
            {MOSQUE_COLOR_PALETTE.map((swatch) => {
              const isSelected = activeColor === swatch.hex;
              const isLight =
                swatch.hex === '#FFFFFF' || swatch.hex === '#FEF3C7' || swatch.hex === '#FBBF24';

              return (
                <button
                  key={swatch.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={`${swatch.name} (${swatch.english})`}
                  title={`${swatch.name} (${swatch.english})`}
                  onClick={() => {
                    playSfx('tap');
                    setActiveColor(swatch.hex);
                  }}
                  style={{ backgroundColor: swatch.hex }}
                  className={`w-11 h-11 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                    isSelected
                      ? 'scale-110 ring-4 ring-[#0D9488] ring-offset-2 border-2 border-slate-800 shadow-md'
                      : 'border-2 border-slate-300 hover:scale-105 shadow-sm'
                  }`}
                >
                  {isSelected && (
                    <span
                      className={`material-symbols-outlined text-[18px] font-bold ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                      aria-hidden="true"
                    >
                      check
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-3 rounded-xl font-tamil text-[14px] font-bold border-2 transition-colors ${
              history.length === 0
                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                : 'bg-surface-container-high hover:bg-primary-container/50 text-on-surface border-outline-variant cursor-pointer active:translate-y-0.5'
            }`}
          >
            <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
              undo
            </span>
            <span>பின்செல்</span>
          </button>

          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-3 rounded-xl font-tamil text-[14px] font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border-2 border-rose-200 transition-colors cursor-pointer active:translate-y-0.5"
          >
            <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
              ink_eraser
            </span>
            <span>வண்ணங்களை அழி</span>
          </button>

          <button
            type="button"
            onClick={handleAutoTheme}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-3 rounded-xl font-tamil text-[14px] font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 border-2 border-amber-300 transition-colors cursor-pointer active:translate-y-0.5"
          >
            <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
              auto_awesome
            </span>
            <span>தானாக வண்ணம்</span>
          </button>

          <button
            type="button"
            onClick={handleSavePng}
            disabled={isSaving}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-3 rounded-xl font-tamil text-[14px] font-bold bg-primary hover:bg-teal-700 text-white border-2 border-teal-800 shadow-[0_3px_0_#0F766E] transition-colors cursor-pointer active:translate-y-0.5 disabled:opacity-70"
          >
            <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
              download
            </span>
            <span>சேமி</span>
          </button>
        </div>
      </div>
    </section>
  );
}
