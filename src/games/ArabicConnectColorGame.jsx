import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Ambient3DDecor from '../components/Ambient3DDecor';
import { useAppState } from '../context/AppContext';
import {
  ARABIC_LETTERS,
  COLOR_PALETTE,
  getShuffledLetters,
  MOSQUE_BUILD_STEPS,
  MOSQUE_REGIONS,
} from '../data/arabicConnectColorData';
import { useAudio } from '../hooks/useAudio';

const InteractiveLantern3D = lazy(() => import('../components/InteractiveLantern3D'));

const INITIAL_REGION_COLORS = {
  sky: '#FFFDF7',
  walls: '#FFFFFF',
  minarets: '#FFFFFF',
  sideDomes: '#FFFFFF',
  dome: '#FFFFFF',
  door: '#FFFFFF',
  windows: '#FFFFFF',
  finials: '#FEF3C7',
};

export function ArabicConnectThumbnail() {
  return (
    <svg
      viewBox="0 0 320 240"
      className="w-full h-full block bg-surface-container-low"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="320" height="240" fill="#FFFDF7" />
      <circle cx="160" cy="126" r="96" fill="#E6FAF6" />

      {/* Mini Mosque Silhouette */}
      <rect x="66" y="108" width="22" height="92" fill="#0D9488" />
      <polygon points="64,108 77,80 90,108" fill="#F59E0B" />
      <rect x="232" y="108" width="22" height="92" fill="#0D9488" />
      <polygon points="230,108 243,80 256,108" fill="#F59E0B" />

      <rect x="88" y="132" width="144" height="68" fill="#FFFFFF" stroke="#0D9488" strokeWidth="3" />
      <path d="M 118 132 C 118 92, 138 72, 160 58 C 182 72, 202 92, 202 132 Z" fill="#0D9488" />
      <path d="M 142 200 V 162 C 142 148, 150 140, 160 136 C 170 140, 178 148, 178 162 V 200 Z" fill="#F59E0B" />
      <circle cx="160" cy="44" r="7" fill="#F59E0B" />
    </svg>
  );
}

export default function ArabicConnectColorGame({ onResetModal }) {
  const { addStars } = useAppState();
  const { playSfx } = useAudio();

  const [shuffledLetters, setShuffledLetters] = useState(() => getShuffledLetters());
  const [mode, setMode] = useState('build'); // 'build' | 'color'
  const [currentIndex, setCurrentIndex] = useState(0); // 0..28
  const [hintActive, setHintActive] = useState(false);
  const [wrongLetterId, setWrongLetterId] = useState(null);
  const [feedback, setFeedback] = useState(
    'அலிஃப் (ا) எழுத்திலிருந்து தொடங்கி வரிசையாக 28 எழுத்துக்களைத் தேர்ந்தெடுங்கள்!'
  );

  // Stage 2 Coloring State
  const [activeBrush, setActiveBrush] = useState(COLOR_PALETTE[0].hex);
  const [regionColors, setRegionColors] = useState(INITIAL_REGION_COLORS);
  const [show3DView, setShow3DView] = useState(false);

  const wrongTimerRef = useRef(null);
  const hintTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
      if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    };
  }, []);

  const nextTargetLetter = useMemo(
    () => ARABIC_LETTERS[currentIndex] || null,
    [currentIndex]
  );

  const lastConnectedLetter = useMemo(
    () => (currentIndex > 0 ? ARABIC_LETTERS[currentIndex - 1] : null),
    [currentIndex]
  );

  const handleResetGame = () => {
    if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
    if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    onResetModal?.();
    playSfx('tap');
    setShuffledLetters(getShuffledLetters());
    setMode('build');
    setCurrentIndex(0);
    setHintActive(false);
    setWrongLetterId(null);
    setRegionColors(INITIAL_REGION_COLORS);
    setShow3DView(false);
    setFeedback('அலிஃப் (ا) எழுத்திலிருந்து தொடங்கி வரிசையாக 28 எழுத்துக்களைத் தேர்ந்தெடுங்கள்!');
  };

  const handleClearColors = () => {
    playSfx('tap');
    setRegionColors({
      sky: '#FFFDF7',
      walls: '#FFFFFF',
      minarets: '#FFFFFF',
      sideDomes: '#FFFFFF',
      dome: '#FFFFFF',
      door: '#FFFFFF',
      windows: '#FFFFFF',
      finials: '#FFFFFF',
    });
    setFeedback('வண்ணங்கள் அழிக்கப்பட்டன — மீண்டும் உங்கள் விருப்பப்படி வண்ணம் தீட்டுங்கள்!');
  };

  const handleTriggerHint = () => {
    if (mode !== 'build') return;
    playSfx('tap');
    setHintActive(true);
    if (nextTargetLetter) {
      setFeedback(`உதவி: '${nextTargetLetter.letter}' (${nextTargetLetter.tamilName}) எழுத்தைத் தேடுங்கள்!`);
    }
    if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    hintTimerRef.current = setTimeout(() => {
      setHintActive(false);
    }, 2000);
  };

  const handleLetterTap = (item) => {
    if (mode !== 'build') return;
    const expectedId = currentIndex + 1;

    if (item.id === expectedId) {
      setWrongLetterId(null);
      setHintActive(false);

      const nextCount = currentIndex + 1;
      setCurrentIndex(nextCount);

      if (nextCount === ARABIC_LETTERS.length) {
        addStars(5);
        playSfx('star');
        setMode('color');
        setFeedback(
          'மாஷா அல்லாஹ்! 28 எழுத்துக்களையும் இணைத்து +5 நட்சத்திரங்கள் வென்றீர்கள்! இப்போது பள்ளிவாசலுக்கு வண்ணம் தீட்டுங்கள்!'
        );
      } else {
        playSfx('correct');
        setFeedback(`நன்று! '${item.letter}' (${item.tamilName}) இணைக்கப்பட்டது!`);
      }
    } else if (item.id > expectedId) {
      playSfx('wrong');
      setWrongLetterId(item.id);
      if (nextTargetLetter) {
        setFeedback(`அடுத்து '${nextTargetLetter.letter}' எழுத்தைத் தேடுங்கள்!`);
      }
      if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = setTimeout(() => {
        setWrongLetterId(null);
      }, 650);
    }
  };

  const paintRegion = (regionKey, e) => {
    if (mode !== 'color') return;
    e.stopPropagation();
    playSfx('tap');
    setRegionColors((prev) => ({
      ...prev,
      [regionKey]: activeBrush,
    }));
  };

  return (
    <section lang="ta" className="w-full max-w-4xl flex flex-col gap-gutter-md font-['Noto_Sans_Tamil']">
      {/* Header Banner */}
      <div className="w-full rounded-xl bg-primary text-on-primary px-gutter-lg sm:px-gutter-xl py-gutter-md shadow-[0_12px_32px_-8px_rgba(13,148,136,0.28)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm">
        <h2 className="font-tamil text-[20px] sm:text-[24px] font-bold leading-snug">
          அரபி எழுத்துக்களை இணைத்து வண்ணம் தீட்டுவோம்
        </h2>

        <span className="inline-flex items-center gap-1.5 bg-secondary text-on-secondary px-gutter-md py-1.5 rounded-full font-tamil text-label-sm font-bold shadow-[0_3px_0_#CA8100] shrink-0 tabular-nums">
          <span
            className="material-symbols-outlined text-[16px]"
            style={{ fontVariationSettings: "'FILL' 1" }}
            aria-hidden="true"
          >
            {mode === 'build' ? 'mosque' : 'palette'}
          </span>
          <span>
            {mode === 'build' ? `எழுத்து ${currentIndex} / ${ARABIC_LETTERS.length}` : 'வண்ணம் தீட்டுவோம்!'}
          </span>
        </span>
      </div>

      {/* Top Section: Live Mosque Canvas */}
      <div className="w-full bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl p-gutter-md sm:p-gutter-lg shadow-[0_12px_32px_-8px_rgba(13,148,136,0.12)] flex flex-col items-center gap-gutter-md">
        <div className="w-full max-w-[440px] mx-auto aspect-[5/4] rounded-xl overflow-hidden border-2 border-outline-variant shadow-inner bg-[#FFFDF7]">
          <svg
            viewBox="0 0 400 320"
            className="w-full h-full block select-none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Stage 1: Progressive Piece-by-Piece Mosque Outline */}
            {mode === 'build' && (
              <>
                <rect x="0" y="0" width="400" height="320" fill="#FFFDF7" />

                {MOSQUE_BUILD_STEPS.filter((item) => item.step <= currentIndex).map((item) => (
                  <path
                    key={item.step}
                    d={item.d}
                    fill="none"
                    stroke="#0D9488"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="animate-draw-stroke"
                  />
                ))}
              </>
            )}

            {/* Stage 2: Multi-Region Colorable Mosque */}
            {mode === 'color' && (
              <>
                {/* Sky Background */}
                <path
                  d={MOSQUE_REGIONS.sky}
                  fill={regionColors.sky}
                  onClick={(e) => paintRegion('sky', e)}
                  className="cursor-pointer transition-colors duration-200"
                />

                {/* Courtyard & Outer Walls */}
                <g onClick={(e) => paintRegion('walls', e)} className="cursor-pointer">
                  {MOSQUE_REGIONS.walls.map((d, idx) => (
                    <path
                      key={`wall-${idx}`}
                      d={d}
                      fill={regionColors.walls}
                      stroke="#006A61"
                      strokeWidth="3"
                      strokeLinejoin="round"
                      className="transition-colors duration-200"
                    />
                  ))}
                </g>

                {/* Left & Right Minarets */}
                <g onClick={(e) => paintRegion('minarets', e)} className="cursor-pointer">
                  {MOSQUE_REGIONS.minarets.map((d, idx) => (
                    <path
                      key={`minaret-${idx}`}
                      d={d}
                      fill={regionColors.minarets}
                      stroke="#006A61"
                      strokeWidth="2.8"
                      strokeLinejoin="round"
                      className="transition-colors duration-200"
                    />
                  ))}
                </g>

                {/* Side Domes */}
                <g onClick={(e) => paintRegion('sideDomes', e)} className="cursor-pointer">
                  {MOSQUE_REGIONS.sideDomes.map((d, idx) => (
                    <path
                      key={`side-dome-${idx}`}
                      d={d}
                      fill={regionColors.sideDomes}
                      stroke="#006A61"
                      strokeWidth="2.8"
                      strokeLinejoin="round"
                      className="transition-colors duration-200"
                    />
                  ))}
                </g>

                {/* Large Central Onion Dome */}
                <g onClick={(e) => paintRegion('dome', e)} className="cursor-pointer">
                  {MOSQUE_REGIONS.dome.map((d, idx) => (
                    <path
                      key={`dome-${idx}`}
                      d={d}
                      fill={regionColors.dome}
                      stroke="#006A61"
                      strokeWidth="3"
                      strokeLinejoin="round"
                      className="transition-colors duration-200"
                    />
                  ))}
                </g>

                {/* Central Facade Arch Detail Line */}
                <path
                  d="M 148 280 V 176 H 252 V 280"
                  fill="none"
                  stroke="#006A61"
                  strokeWidth="2.4"
                  pointerEvents="none"
                />

                {/* Central Arched Entrance Doorway */}
                <path
                  d={MOSQUE_REGIONS.door}
                  fill={regionColors.door}
                  stroke="#006A61"
                  strokeWidth="3"
                  strokeLinejoin="round"
                  onClick={(e) => paintRegion('door', e)}
                  className="cursor-pointer transition-colors duration-200"
                />

                {/* Arched Side Windows */}
                <g onClick={(e) => paintRegion('windows', e)} className="cursor-pointer">
                  {MOSQUE_REGIONS.windows.map((d, idx) => (
                    <path
                      key={`window-${idx}`}
                      d={d}
                      fill={regionColors.windows}
                      stroke="#006A61"
                      strokeWidth="2.8"
                      strokeLinejoin="round"
                      className="transition-colors duration-200"
                    />
                  ))}
                </g>

                {/* Crescent Finials & Night-Sky Stars */}
                <g onClick={(e) => paintRegion('finials', e)} className="cursor-pointer">
                  <line x1="200" y1="66" x2="200" y2="54" stroke="#006A61" strokeWidth="2.5" />
                  {MOSQUE_REGIONS.finials.map((d, idx) => (
                    <path
                      key={`finial-${idx}`}
                      d={d}
                      fill={regionColors.finials}
                      stroke="#006A61"
                      strokeWidth="2"
                      strokeLinejoin="round"
                      className="transition-colors duration-200"
                    />
                  ))}
                </g>
              </>
            )}
          </svg>
        </div>

        {/* Status Strip Below Canvas: Badge + Last Connected Letter + Hint Button */}
        <div className="w-full max-w-[540px] flex flex-wrap items-center justify-center gap-gutter-sm">
          <span className="inline-flex items-center px-gutter-md py-1 rounded-full bg-surface-container-high border border-outline-variant font-tamil text-[13px] font-bold text-on-surface tabular-nums">
            {mode === 'build' ? `எழுத்து ${currentIndex} / 28` : 'வண்ணம் தீட்டுவோம்!'}
          </span>

          {mode === 'build' && (
            <>
              <div className="inline-flex items-center gap-2 px-gutter-md py-1 rounded-full bg-primary-container text-on-primary-container font-tamil text-[14px] font-bold">
                {lastConnectedLetter ? (
                  <>
                    <span>இணைத்தது:</span>
                    <span dir="rtl" lang="ar" className="font-arabic text-[18px] text-primary">
                      {lastConnectedLetter.letter}
                    </span>
                    <span>— {lastConnectedLetter.tamilName}</span>
                  </>
                ) : (
                  <>
                    <span>தொடக்கம்:</span>
                    <span dir="rtl" lang="ar" className="font-arabic text-[18px] text-primary">
                      ا
                    </span>
                    <span>— அலிஃப்</span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={handleTriggerHint}
                className="inline-flex items-center gap-1 px-gutter-md py-1 rounded-full bg-surface-container-high hover:bg-primary-container/50 text-primary font-tamil text-[13px] font-bold border border-outline-variant cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  lightbulb
                </span>
                <span>உதவி</span>
              </button>
            </>
          )}
        </div>

        {/* Feedback Banner */}
        <p
          role="status"
          aria-live="polite"
          className={`text-center font-tamil text-[15px] font-bold min-h-[24px] ${
            wrongLetterId ? 'text-[#BA1A1A]' : 'text-primary'
          }`}
        >
          {feedback}
        </p>

        {/* Bottom Section: Stage 1 Large Shuffled Arabic Letter Tray OR Stage 2 Color Palette */}
        {mode === 'build' ? (
          <div className="w-full pt-gutter-sm border-t border-outline-variant/60">
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 sm:gap-2.5">
              {shuffledLetters.map((item) => {
                const isCompleted = item.id <= currentIndex;
                const isHintTarget = hintActive && item.id === currentIndex + 1;
                const isWrong = wrongLetterId === item.id;

                let btnClasses =
                  'bg-white border-2 border-[#0D9488] text-on-surface hover:bg-primary-container/25 cursor-pointer active:scale-95';
                if (isCompleted) {
                  btnClasses =
                    'bg-[#0D9488] border-2 border-[#006A61] text-white opacity-75 cursor-default';
                } else if (isWrong) {
                  btnClasses =
                    'bg-[#FEE2E2] border-2 border-[#BA1A1A] text-[#BA1A1A] animate-shake cursor-pointer';
                } else if (isHintTarget) {
                  btnClasses =
                    'bg-secondary-container border-2 border-[#F59E0B] text-[#2A1700] ring-4 ring-[#F59E0B]/45 animate-pulse cursor-pointer';
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isCompleted}
                    onClick={() => handleLetterTap(item)}
                    aria-label={`${item.letter} - ${item.tamilName}`}
                    className={`relative min-h-[54px] sm:min-h-[60px] rounded-xl flex items-center justify-center transition-all duration-state-change focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 ${btnClasses}`}
                  >
                    <span
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-2xl sm:text-3xl font-bold leading-none"
                    >
                      {item.letter}
                    </span>

                    {isCompleted && (
                      <span
                        className="absolute top-1 right-1 material-symbols-outlined text-[14px] text-white/90"
                        aria-hidden="true"
                      >
                        check_circle
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="w-full flex flex-col items-center gap-gutter-md pt-gutter-sm border-t border-outline-variant/60">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-gutter-sm">
              {COLOR_PALETTE.map((swatch) => {
                const isSelected = activeBrush === swatch.hex;
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => {
                      playSfx('tap');
                      setActiveBrush(swatch.hex);
                    }}
                    title={swatch.name}
                    aria-label={swatch.name}
                    aria-pressed={isSelected}
                    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full border-2 transition-transform cursor-pointer ${
                      isSelected
                        ? 'scale-115 border-on-surface ring-4 ring-deep-emerald-teal/35 shadow-md'
                        : 'border-outline-variant hover:scale-105'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
              <button
                type="button"
                onClick={handleClearColors}
                className="inline-flex items-center gap-1.5 px-gutter-lg py-gutter-sm rounded-full bg-surface-container-high hover:bg-surface-container text-on-surface-variant font-tamil text-[14px] font-bold border border-outline-variant cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  format_color_reset
                </span>
                <span>வண்ணங்களை அழி</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playSfx('tap');
                  setShow3DView((prev) => !prev);
                }}
                aria-pressed={show3DView}
                className={`inline-flex items-center gap-1.5 px-gutter-lg py-gutter-sm rounded-full font-tamil text-[14px] font-bold border transition-colors cursor-pointer ${
                  show3DView
                    ? 'bg-primary text-on-primary border-[#005049]'
                    : 'bg-primary-container/60 hover:bg-primary-container text-on-primary-container border-outline-variant'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  view_in_ar
                </span>
                <span>3D விளக்குப் பார்வை</span>
              </button>

              <button
                type="button"
                onClick={handleResetGame}
                className="inline-flex items-center gap-1.5 px-gutter-xl py-gutter-sm rounded-full bg-secondary text-on-secondary font-tamil text-[14px] font-bold shadow-[0_4px_0_#CA8100] hover:brightness-105 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  replay
                </span>
                <span>மீண்டும் விளையாடு</span>
              </button>
            </div>

            {show3DView && (
              <div className="relative w-full max-w-[440px] rounded-xl overflow-hidden bg-primary p-gutter-md shadow-[0_12px_32px_-8px_rgba(13,148,136,0.3)]">
                <Ambient3DDecor variant="celebration" />
                <div className="relative z-10">
                  <Suspense
                    fallback={
                      <div className="w-full h-[260px] sm:h-[320px] rounded-xl bg-white/10 flex items-center justify-center text-white font-tamil text-sm">
                        3D விளக்கு ஏற்றப்படுகிறது...
                      </div>
                    }
                  >
                    <InteractiveLantern3D />
                  </Suspense>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
