import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppState } from '../context/AppContext';
import {
  DIFFERENCES,
  FALLBACK_IMAGE_1,
  FALLBACK_IMAGE_2,
  IMAGE_1,
  IMAGE_2,
} from '../data/spotDifferenceData';
import { useAudio } from '../hooks/useAudio';

export function SpotDifferenceThumbnail() {
  return (
    <svg
      viewBox="0 0 320 240"
      className="w-full h-full block bg-surface-container-low"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="320" height="240" fill="#FFFDF7" />
      <circle cx="160" cy="120" r="96" fill="#E6FAF6" />

      {/* Split Picture Cards */}
      <rect x="46" y="58" width="102" height="124" rx="14" fill="#FFFFFF" stroke="#0D9488" strokeWidth="3" />
      <rect x="172" y="58" width="102" height="124" rx="14" fill="#FFFFFF" stroke="#0D9488" strokeWidth="3" />

      {/* Mini Mosque Shapes */}
      <path d="M 72 150 V 118 C 72 100 84 90 97 84 C 110 90 122 100 122 118 V 150 Z" fill="#0D9488" fillOpacity="0.2" stroke="#0D9488" strokeWidth="2.5" />
      <path d="M 198 150 V 118 C 198 100 210 90 223 84 C 236 90 248 100 248 118 V 150 Z" fill="#0D9488" fillOpacity="0.2" stroke="#0D9488" strokeWidth="2.5" />

      {/* Highlighted Difference Dots */}
      <circle cx="97" cy="76" r="7" fill="#F59E0B" />
      <circle cx="223" cy="76" r="7" fill="none" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="3 2" />

      {/* Magnifying Glass */}
      <g transform="translate(132, 92)">
        <circle cx="32" cy="32" r="24" fill="#FFFDF7" fillOpacity="0.88" stroke="#F59E0B" strokeWidth="6" />
        <line x1="50" y1="50" x2="72" y2="72" stroke="#0F766E" strokeWidth="9" strokeLinecap="round" />
        <path d="M 23 32 L 29 38 L 42 25" fill="none" stroke="#10B981" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export default function SpotDifferenceGame({ onRoundComplete, onResetModal }) {
  const { addStars } = useAppState();
  const { playSfx } = useAudio();

  const [img1Src, setImg1Src] = useState(IMAGE_1);
  const [img2Src, setImg2Src] = useState(IMAGE_2);
  const [foundIds, setFoundIds] = useState([]);
  const [hintDiffId, setHintDiffId] = useState(null);
  const [wrongMarker, setWrongMarker] = useState(null); // { panel, x, y }
  const [feedback, setFeedback] = useState(
    'இரு படங்களையும் ஒப்பிட்டு 7 வித்தியாசங்களைத் தொட்டுக் கண்டுபிடியுங்கள்!'
  );

  const starsAwardedRef = useRef(false);
  const hintTimerRef = useRef(null);
  const wrongTimerRef = useRef(null);

  // Gracefully fall back to inline aligned SVG scenes if cropped JPGs are not added yet
  useEffect(() => {
    let active = true;

    const probe1 = new Image();
    probe1.onload = () => {
      if (active) setImg1Src(IMAGE_1);
    };
    probe1.onerror = () => {
      if (active) setImg1Src(FALLBACK_IMAGE_1);
    };
    probe1.src = IMAGE_1;

    const probe2 = new Image();
    probe2.onload = () => {
      if (active) setImg2Src(IMAGE_2);
    };
    probe2.onerror = () => {
      if (active) setImg2Src(FALLBACK_IMAGE_2);
    };
    probe2.src = IMAGE_2;

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
      if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
    };
  }, []);

  const isCompleted = foundIds.length === DIFFERENCES.length;

  const foundDifferences = useMemo(
    () => DIFFERENCES.filter((diff) => foundIds.includes(diff.id)),
    [foundIds]
  );

  const handleRestart = useCallback(() => {
    if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
    starsAwardedRef.current = false;
    onResetModal?.();
    playSfx('tap');
    setFoundIds([]);
    setHintDiffId(null);
    setWrongMarker(null);
    setFeedback('இரு படங்களையும் ஒப்பிட்டு 7 வித்தியாசங்களைத் தொட்டுக் கண்டுபிடியுங்கள்!');
  }, [onResetModal, playSfx]);

  const handleHint = () => {
    if (isCompleted) return;
    const unfound = DIFFERENCES.find((diff) => !foundIds.includes(diff.id));
    if (!unfound) return;

    playSfx('tap');
    setHintDiffId(unfound.id);
    setFeedback('உதவி: மஞ்சள் வளையம் காட்டும் இடத்தைக் கவனமாகப் பாருங்கள்!');

    if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    hintTimerRef.current = setTimeout(() => {
      setHintDiffId(null);
    }, 2600);
  };

  const handleImageTap = (panelNumber, event) => {
    if (isCompleted) return;

    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const xPercent = ((event.clientX - rect.left) / rect.width) * 100;
    const yPercent = ((event.clientY - rect.top) / rect.height) * 100;

    // Prioritize closest unfound difference within radiusPercent
    const unfoundMatches = DIFFERENCES.filter(
      (diff) =>
        !foundIds.includes(diff.id) &&
        Math.hypot(xPercent - diff.xPercent, yPercent - diff.yPercent) <= diff.radiusPercent
    ).sort(
      (a, b) =>
        Math.hypot(xPercent - a.xPercent, yPercent - a.yPercent) -
        Math.hypot(xPercent - b.xPercent, yPercent - b.yPercent)
    );

    if (unfoundMatches.length > 0) {
      const matched = unfoundMatches[0];
      const nextFoundIds = [...foundIds, matched.id];
      setFoundIds(nextFoundIds);
      setWrongMarker(null);
      if (hintDiffId === matched.id) {
        setHintDiffId(null);
      }

      if (nextFoundIds.length === DIFFERENCES.length) {
        if (!starsAwardedRef.current) {
          starsAwardedRef.current = true;
          addStars(5);
        }
        playSfx('star');
        setFeedback(
          'மாஷா அல்லாஹ்! 7 வித்தியாசங்களையும் கண்டுபிடித்து +5 நட்சத்திரங்கள் பெற்றுள்ளீர்கள்!'
        );
        onRoundComplete?.({
          earnedStars: 5,
          rewardTitle: 'மாஷா அல்லாஹ்!',
          rewardSubtitle:
            'இரு படங்களுக்கும் இடையே உள்ள 7 வித்தியாசங்களையும் சரியாகக் கண்டுபிடித்து +5 நட்சத்திரங்கள் பெற்றுள்ளீர்கள்!',
          playAgainLabel: 'மீண்டும் விளையாடு',
          onPlayAgain: handleRestart,
        });
      } else {
        playSfx('correct');
        setFeedback(`நன்று! ${matched.labelTamil} கண்டுபிடிக்கப்பட்டது!`);
      }
      return;
    }

    // Check if tapping an already found difference so kids aren't penalized
    const alreadyFoundMatch = DIFFERENCES.find(
      (diff) =>
        foundIds.includes(diff.id) &&
        Math.hypot(xPercent - diff.xPercent, yPercent - diff.yPercent) <= diff.radiusPercent
    );
    if (alreadyFoundMatch) {
      playSfx('tap');
      setFeedback(`இது ஏற்கனவே கண்டுபிடிக்கப்பட்டது: ${alreadyFoundMatch.labelTamil}`);
      return;
    }

    // Wrong tap feedback
    playSfx('wrong');
    setWrongMarker({ panel: panelNumber, x: xPercent, y: yPercent });
    setFeedback('இங்கே வித்தியாசம் இல்லை! இரு படங்களையும் இன்னும் கூர்ந்து பாருங்கள்.');
    if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
    wrongTimerRef.current = setTimeout(() => {
      setWrongMarker(null);
    }, 750);
  };

  const renderPanelOverlays = (panelNumber) => (
    <>
      {/* Found Emerald Rings */}
      {foundDifferences.map((diff) => (
        <div
          key={`found-${panelNumber}-${diff.id}`}
          style={{
            left: `${diff.xPercent}%`,
            top: `${diff.yPercent}%`,
            width: `${diff.radiusPercent * 2}%`,
          }}
          className="pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-emerald-500 bg-emerald-400/20 shadow-[0_0_12px_rgba(16,185,129,0.55)] flex items-start justify-end"
        >
          <span className=" -mt-2 -mr-2 w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center shadow">
            {diff.id}
          </span>
        </div>
      ))}

      {/* Active Hint Gold Ring */}
      {hintDiffId !== null &&
        DIFFERENCES.filter((diff) => diff.id === hintDiffId).map((diff) => (
          <div
            key={`hint-${panelNumber}-${diff.id}`}
            style={{
              left: `${diff.xPercent}%`,
              top: `${diff.yPercent}%`,
              width: `${diff.radiusPercent * 2.2}%`,
            }}
            className="pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-amber-400 bg-amber-300/25 shadow-[0_0_16px_rgba(245,158,11,0.75)]"
          >
            <span className="absolute inset-0 rounded-full border-4 border-amber-400 animate-ping" />
          </div>
        ))}

      {/* Wrong Tap Temporary Marker */}
      {wrongMarker?.panel === panelNumber && (
        <div
          style={{ left: `${wrongMarker.x}%`, top: `${wrongMarker.y}%` }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-rose-500/90 text-white font-bold text-[18px] flex items-center justify-center shadow-md"
        >
          ×
        </div>
      )}
    </>
  );

  return (
    <section
      lang="ta"
      className="w-full max-w-5xl flex flex-col gap-gutter-md font-['Noto_Sans_Tamil']"
    >
      {/* Crisp Main Card */}
      <div className="w-full bg-white/95 border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl p-gutter-md sm:p-gutter-xl shadow-[0_14px_34px_-8px_rgba(13,148,136,0.16)] flex flex-col gap-gutter-md">
        {/* Header & 7-Circle Progress Strip */}
        <div className="w-full rounded-xl bg-primary text-on-primary px-gutter-md sm:px-gutter-lg py-gutter-md shadow-[0_10px_24px_-8px_rgba(13,148,136,0.3)] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-gutter-sm">
          <div>
            <h2 className="font-tamil text-[20px] sm:text-[24px] font-bold leading-snug">
              படத்தில் வித்தியாசம் கண்டுபிடி
            </h2>
            <p className="font-tamil text-[13px] sm:text-[14px] text-teal-50 mt-0.5">
              இரு படங்களுக்கும் இடையே உள்ள 7 வித்தியாசங்களைக் கண்டுபிடி!
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0"
            aria-label={`கண்டுபிடித்த வித்தியாசங்கள்: ${foundIds.length} / ${DIFFERENCES.length}`}
          >
            {DIFFERENCES.map((diff) => {
              const isFound = foundIds.includes(diff.id);
              return (
                <span
                  key={diff.id}
                  title={isFound ? diff.labelTamil : `வித்தியாசம் ${diff.id}`}
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full font-bold text-[14px] flex items-center justify-center transition-all border-2 tabular-nums ${
                    isFound
                      ? 'bg-emerald-400 text-slate-900 border-white shadow-[0_0_10px_rgba(52,211,153,0.75)] scale-105'
                      : 'bg-white/15 text-white border-white/40'
                  }`}
                >
                  {isFound ? '✓' : diff.id}
                </span>
              );
            })}
          </div>
        </div>

        {/* Action & Feedback Strip */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 bg-surface-container-low border border-outline-variant rounded-xl px-gutter-md py-2.5">
          <p
            className={`font-tamil text-[14px] sm:text-[15px] font-semibold flex-1 ${
              isCompleted ? 'text-emerald-700' : 'text-on-surface'
            }`}
          >
            {feedback}
          </p>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!isCompleted && (
              <button
                type="button"
                onClick={handleHint}
                className="inline-flex items-center gap-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 border-2 border-amber-300 px-3.5 py-2 rounded-full font-tamil text-[13px] font-bold transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  lightbulb
                </span>
                <span>உதவி</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleRestart}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-tamil text-[13px] font-bold transition-colors cursor-pointer ${
                isCompleted
                  ? 'bg-secondary text-on-secondary shadow-[0_3px_0_#CA8100] hover:brightness-105'
                  : 'bg-surface-container-high hover:bg-primary-container/50 text-on-surface border border-outline-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                replay
              </span>
              <span>மீண்டும் விளையாடு</span>
            </button>
          </div>
        </div>

        {/* Side-by-Side Responsive Image Panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Panel 1 */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-1">
              <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1 rounded-full font-tamil text-[13px] font-bold">
                படம் 1
              </span>
              <span className="font-tamil text-[12px] text-on-surface-variant font-medium">
                வித்தியாசத்தைத் தொடுங்கள்
              </span>
            </div>

            <div
              role="button"
              tabIndex={0}
              aria-label="படம் 1 - வித்தியாசத்தைத் தொட்டுக் கண்டுபிடி"
              onClick={(e) => handleImageTap(1, e)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                }
              }}
              className="relative w-full overflow-hidden rounded-2xl border-2 border-outline-variant bg-white shadow-sm cursor-crosshair select-none touch-manipulation"
            >
              <img
                src={img1Src}
                alt="பள்ளிவாசல் காட்சி படம் 1"
                draggable={false}
                className="w-full h-auto block select-none pointer-events-none"
              />
              {renderPanelOverlays(1)}
            </div>
          </div>

          {/* Panel 2 */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-1">
              <span className="inline-flex items-center gap-1.5 bg-secondary/20 text-amber-900 px-3 py-1 rounded-full font-tamil text-[13px] font-bold">
                படம் 2
              </span>
              <span className="font-tamil text-[12px] text-on-surface-variant font-medium">
                இரு படங்களிலும் தொடலாம்
              </span>
            </div>

            <div
              role="button"
              tabIndex={0}
              aria-label="படம் 2 - வித்தியாசத்தைத் தொட்டுக் கண்டுபிடி"
              onClick={(e) => handleImageTap(2, e)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                }
              }}
              className="relative w-full overflow-hidden rounded-2xl border-2 border-outline-variant bg-white shadow-sm cursor-crosshair select-none touch-manipulation"
            >
              <img
                src={img2Src}
                alt="பள்ளிவாசல் காட்சி படம் 2"
                draggable={false}
                className="w-full h-auto block select-none pointer-events-none"
              />
              {renderPanelOverlays(2)}
            </div>
          </div>
        </div>

        {/* Discovered Clues List */}
        <div className="w-full pt-1 flex flex-wrap gap-2">
          {DIFFERENCES.map((diff) => {
            const isFound = foundIds.includes(diff.id);
            return (
              <span
                key={`clue-${diff.id}`}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-tamil text-[12px] sm:text-[13px] font-semibold border transition-colors ${
                  isFound
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : 'bg-slate-50 text-slate-400 border-slate-200'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                    isFound ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {isFound ? '✓' : diff.id}
                </span>
                <span>{isFound ? diff.labelTamil : `வித்தியாசம் ${diff.id}`}</span>
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
}
