import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAppState } from '../context/AppContext';
import { PROPHETS_TRAIL, SEERAH_TRAIL } from '../data/islamicJourneyData';
import { useAudio } from '../hooks/useAudio';

const SEERAH_COORDS = [
  { x: 115, y: 405 },
  { x: 245, y: 290 },
  { x: 165, y: 125 },
  { x: 400, y: 88 },
  { x: 585, y: 165 },
  { x: 495, y: 315 },
  { x: 685, y: 392 },
];

const PROPHETS_COORDS = Array.from({ length: 25 }, (_, index) => {
  const row = Math.floor(index / 5);
  const colInRow = index % 5;
  const col = row % 2 === 0 ? colInRow : 4 - colInRow;
  return {
    x: 95 + col * 165,
    y: 88 + row * 122,
  };
});

function buildSmoothPath(coords) {
  if (!coords.length) return '';
  let d = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 1; i < coords.length; i += 1) {
    const prev = coords[i - 1];
    const curr = coords[i];
    const midX = (prev.x + curr.x) / 2;
    const midY = (prev.y + curr.y) / 2;
    if (Math.abs(prev.y - curr.y) > 60 && Math.abs(prev.x - curr.x) < 20) {
      // Serpentine U-turn around the side edge
      const bulge = curr.x > 400 ? 64 : -64;
      d += ` C ${prev.x + bulge} ${prev.y}, ${curr.x + bulge} ${curr.y}, ${curr.x} ${curr.y}`;
    } else {
      d += ` Q ${prev.x} ${midY}, ${midX} ${midY} T ${curr.x} ${curr.y}`;
    }
  }
  return d;
}

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function MilestoneIcon({ type, className = 'w-6 h-6' }) {
  switch (type) {
    case 'kaaba':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <polygon points="7,12 18,14.5 18,30 7,27.5" fill="#1E293B" />
          <polygon points="18,14.5 29,12 29,27.5 18,30" fill="#0F172A" />
          <polygon points="7,12 18,9.5 29,12 18,14.5" fill="#334155" />
          <polygon points="7,16.5 18,19 18,22 7,19.5" fill="#F59E0B" />
          <polygon points="18,19 29,16.5 29,19.5 18,22" fill="#D97706" />
          <rect x="12" y="21.5" width="3.5" height="6" rx="0.6" fill="#FDE68A" />
        </svg>
      );
    case 'cave':
    case 'cave-thawr':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M4 30L13 10L20 18L26 11L32 30H4Z" fill="#78716C" />
          <path d="M12 30C12 22 15 19 18 19C21 19 24 22 24 30H12Z" fill="#1E293B" />
          <circle cx="18" cy="24" r="2.2" fill="#F59E0B" />
        </svg>
      );
    case 'oasis':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <rect x="16.5" y="15" width="3" height="13" rx="1" fill="#92400E" />
          <path d="M18 15C13 11 8 13 6 16C10 15 14 15 18 16Z" fill="#0D9488" />
          <path d="M18 15C23 11 28 13 30 16C26 15 22 15 18 16Z" fill="#0D9488" />
          <path d="M18 15C15 9 11 8 9 10C13 10 16 12 18 15Z" fill="#10B981" />
          <path d="M18 15C21 9 25 8 27 10C23 10 20 12 18 15Z" fill="#10B981" />
          <ellipse cx="18" cy="29" rx="11" ry="3" fill="#38BDF8" fillOpacity="0.6" />
        </svg>
      );
    case 'night':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <circle cx="18" cy="18" r="14" fill="#1E293B" />
          <path
            d="M17 9C12.5 9 9 12.5 9 17C9 21.5 12.5 25 17 25C19 25 20.8 24.2 22.2 23C19.5 23.6 16.8 22.7 15.1 20.9C12.9 18.6 12.9 14.8 15.1 12.5C16.8 10.7 19.5 9.8 22.2 10.4C20.8 9.2 19 9 17 9Z"
            fill="#FDE68A"
          />
          <circle cx="24" cy="13" r="1.6" fill="#F59E0B" />
          <circle cx="25" cy="20" r="1.2" fill="#FFFDF7" />
        </svg>
      );
    case 'mosque':
    case 'final':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M11 20C11 14 14.5 10 18 9C21.5 10 25 14 25 20Z" fill="#0D9488" />
          <circle cx="18" cy="6.5" r="1.8" fill="#F59E0B" />
          <rect x="8" y="20" width="20" height="11" rx="1.5" fill="#FFFDF7" stroke="#0D9488" strokeWidth="1.4" />
          <path d="M15.5 31V24.5C15.5 23 16.7 22 18 22C19.3 22 20.5 23 20.5 24.5V31Z" fill="#F59E0B" />
        </svg>
      );
    case 'ark':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <rect x="11" y="11" width="14" height="7" rx="1.5" fill="#F59E0B" />
          <polygon points="5,18 31,18 26,25 10,25" fill="#B45309" />
          <path d="M4 28C8 26 11 29.5 15 28C19 26 22 29.5 26 28C29 26.5 31 28.5 33 28" fill="none" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'camel':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path
            d="M8 22C8 17 11 14 14 14C16 14 17 11 19 11C21 11 22 15 25 15C27 15 28 12 30 12C31 12 31.5 14 30 15.5C29 16.5 28 18 27 20V28H24.5V22.5H13.5V28H11V22H8Z"
            fill="#D97706"
          />
        </svg>
      );
    case 'zamzam':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M18 6C18 6 10 15.5 10 21.5C10 26 13.6 29.5 18 29.5C22.4 29.5 26 26 26 21.5C26 15.5 18 6 18 6Z" fill="#0EA5E9" />
          <path d="M14.5 21C14.5 23.5 16 25 18 25.5" fill="none" stroke="#FFFDF7" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'staff':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M14 30L21 10C22 7 25.5 6 27 8.5C28 10 27 12 25 12" fill="none" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
          <circle cx="11" cy="14" r="2.2" fill="#F59E0B" />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M18 6L28 10V18C28 24.5 23.5 29 18 31C12.5 29 8 24.5 8 18V10L18 6Z" fill="#0D9488" stroke="#F59E0B" strokeWidth="2" />
          <circle cx="18" cy="18" r="4" fill="#FDE68A" />
        </svg>
      );
    case 'whale':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M7 20C7 14 12.5 10.5 18.5 10.5C23.5 10.5 26.5 13 27 17.5C29 16.5 31 14.5 32 13C31.8 16 30.5 18.5 28.5 20C30.2 21.2 31.5 23 32 24.8C29.5 24 27.5 22.8 26 21.8C24 23.6 21.2 24.5 18 24.5H11C8.5 24.5 7 22.5 7 20Z" fill="#0D9488" />
          <circle cx="12" cy="18" r="1.2" fill="#FFFDF7" />
        </svg>
      );
    case 'scroll':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <rect x="9" y="8" width="18" height="20" rx="2.5" fill="#FFFDF7" stroke="#F59E0B" strokeWidth="1.8" />
          <line x1="13" y1="14" x2="23" y2="14" stroke="#0D9488" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="13" y1="19" x2="23" y2="19" stroke="#0D9488" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="13" y1="24" x2="19" y2="24" stroke="#F59E0B" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'star':
    default:
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M18 6L21 15L30 18L21 21L18 30L15 21L6 18L15 15Z" fill="#F59E0B" />
        </svg>
      );
  }
}

export function JourneyMapThumbnail() {
  return (
    <svg
      viewBox="0 0 320 240"
      className="w-full h-full block bg-surface-container-low"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="map-thumb-scroll" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFDF7" />
          <stop offset="100%" stopColor="#FFEEDE" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="320" height="240" fill="#E6FAF6" />
      {/* Scroll Parchment */}
      <rect x="26" y="28" width="268" height="184" rx="20" fill="url(#map-thumb-scroll)" stroke="#0D9488" strokeWidth="3" />

      {/* Winding Dotted Trail */}
      <path
        d="M 68 176 Q 112 118, 158 136 T 250 74"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="5"
        strokeDasharray="8 8"
        strokeLinecap="round"
      />

      {/* Nodes */}
      <circle cx="68" cy="176" r="14" fill="#0D9488" stroke="#FFFDF7" strokeWidth="3" />
      <circle cx="158" cy="136" r="15" fill="#F59E0B" stroke="#FFFDF7" strokeWidth="3" />
      <circle cx="250" cy="74" r="15" fill="#006A61" stroke="#FDE68A" strokeWidth="3" />

      {/* Mini Compass */}
      <g transform="translate(262, 174)">
        <circle cx="0" cy="0" r="18" fill="#FFFDF7" stroke="#0D9488" strokeWidth="2" />
        <path d="M 0 -12 L 4 0 L 0 12 L -4 0 Z" fill="#F59E0B" />
      </g>
    </svg>
  );
}

export default function IslamicJourneyMapGame({ onRoundComplete, onResetModal }) {
  const { addStars } = useAppState();
  const { playSfx } = useAudio();

  const [mode, setMode] = useState('seerah'); // 'seerah' | 'prophets'
  const trail = mode === 'seerah' ? SEERAH_TRAIL : PROPHETS_TRAIL;
  const coords = mode === 'seerah' ? SEERAH_COORDS : PROPHETS_COORDS;
  const viewBox = mode === 'seerah' ? { w: 800, h: 500 } : { w: 850, h: 660 };
  const completionBonus = mode === 'seerah' ? 5 : 10;

  const [completedIds, setCompletedIds] = useState([]);
  const [selectedStepId, setSelectedStepId] = useState(null);
  const [modalStep, setModalStep] = useState('explanation'); // 'explanation' | 'question'
  const [shuffledOptions, setShuffledOptions] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [quizSolved, setQuizSolved] = useState(false);
  const [journeyComplete, setJourneyComplete] = useState(false);
  const [starsEarnedThisRun, setStarsEarnedThisRun] = useState(0);

  const unlockedStepNumber = Math.min(trail.length, completedIds.length + 1);
  const currentStep = trail[unlockedStepNumber - 1];
  const activeStep = useMemo(
    () => trail.find((step) => step.id === selectedStepId) || null,
    [selectedStepId, trail]
  );

  const resetMode = useCallback(
    (nextMode) => {
      onResetModal?.();
      playSfx('tap');
      setMode(nextMode);
      setCompletedIds([]);
      setSelectedStepId(null);
      setModalStep('explanation');
      setShuffledOptions([]);
      setSelectedOption(null);
      setQuizSolved(false);
      setJourneyComplete(false);
      setStarsEarnedThisRun(0);
    },
    [onResetModal, playSfx]
  );

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape' && selectedStepId !== null) {
        setSelectedStepId(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedStepId]);

  const openStepModal = (step) => {
    const isUnlocked = step.id <= unlockedStepNumber;
    if (!isUnlocked) {
      playSfx('wrong');
      return;
    }
    playSfx('tap');
    setSelectedStepId(step.id);
    setModalStep('explanation');
    setSelectedOption(null);
    setQuizSolved(completedIds.includes(step.id));
    setShuffledOptions(step.quiz ? shuffleArray(step.quiz.options) : []);
  };

  const completeMilestone = (step) => {
    const alreadyDone = completedIds.includes(step.id);
    let nextCompleted = completedIds;
    let added = 0;

    if (!alreadyDone) {
      nextCompleted = [...completedIds, step.id];
      setCompletedIds(nextCompleted);
      added = 1;
      addStars(1);
    }

    const finishedAll = nextCompleted.length === trail.length;
    if (finishedAll && !journeyComplete) {
      const totalAdded = added + completionBonus;
      addStars(completionBonus);
      setStarsEarnedThisRun((prev) => prev + totalAdded);
      setJourneyComplete(true);
      setSelectedStepId(null);
      playSfx('star');

      onRoundComplete?.({
        earnedStars: starsEarnedThisRun + totalAdded,
        rewardTitle: 'வாழ்த்துகள்!',
        rewardSubtitle:
          mode === 'seerah'
            ? `நபி (ஸல்) வாழ்க்கை வரலாற்றுப் பயணத்தை நிறைவு செய்து +${completionBonus} போனஸ் நட்சத்திரங்கள் பெற்றுள்ளீர்கள்!`
            : `25 நபிமார்கள் வரலாற்றுப் பயணத்தை நிறைவு செய்து +${completionBonus} போனஸ் நட்சத்திரங்கள் பெற்றுள்ளீர்கள்!`,
        playAgainLabel: 'மீண்டும் விளையாடு',
        secondaryActionLabel:
          mode === 'seerah' ? '25 நபிமார்கள் பாதை →' : 'நபி (ஸல்) வரலாற்றுப் பாதை →',
        onPlayAgain: () => resetMode(mode),
        onSecondaryAction: () => resetMode(mode === 'seerah' ? 'prophets' : 'seerah'),
      });
    } else {
      if (added > 0) {
        setStarsEarnedThisRun((prev) => prev + added);
      }
      playSfx('correct');
      setSelectedStepId(null);
    }
  };

  const handleSelectQuizOption = (option) => {
    if (!activeStep?.quiz || quizSolved) return;
    setSelectedOption(option);

    if (option === activeStep.quiz.a) {
      setQuizSolved(true);
      playSfx('correct');
      if (!completedIds.includes(activeStep.id)) {
        setCompletedIds((prev) => (prev.includes(activeStep.id) ? prev : [...prev, activeStep.id]));
        addStars(1);
        setStarsEarnedThisRun((prev) => prev + 1);
      }
    } else {
      playSfx('wrong');
    }
  };

  const fullPathD = useMemo(() => buildSmoothPath(coords), [coords]);
  const completedCoords = useMemo(
    () => coords.slice(0, unlockedStepNumber),
    [coords, unlockedStepNumber]
  );
  const completedPathD = useMemo(() => buildSmoothPath(completedCoords), [completedCoords]);
  const walkerCoord = coords[unlockedStepNumber - 1] || coords[0];

  return (
    <section lang="ta" className="w-full max-w-5xl flex flex-col gap-gutter-lg font-['Noto_Sans_Tamil']">
      {/* Mode Selection Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
        <button
          type="button"
          onClick={() => resetMode('seerah')}
          aria-pressed={mode === 'seerah'}
          className={`px-gutter-lg py-gutter-sm rounded-full font-tamil text-[14px] sm:text-[15px] font-bold transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 ${
            mode === 'seerah'
              ? 'bg-primary text-on-primary shadow-[0_3px_0_#005049]'
              : 'bg-surface-container text-on-surface-variant border border-outline-variant hover:border-deep-emerald-teal'
          }`}
        >
          நபி (ஸல்) வாழ்க்கை வரலாறு (7 படிகள்)
        </button>

        <button
          type="button"
          onClick={() => resetMode('prophets')}
          aria-pressed={mode === 'prophets'}
          className={`px-gutter-lg py-gutter-sm rounded-full font-tamil text-[14px] sm:text-[15px] font-bold transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 ${
            mode === 'prophets'
              ? 'bg-primary text-on-primary shadow-[0_3px_0_#005049]'
              : 'bg-surface-container text-on-surface-variant border border-outline-variant hover:border-deep-emerald-teal'
          }`}
        >
          25 நபிமார்கள் வரலாற்றுப் பாதை (25 படிகள்)
        </button>
      </div>

      {/* Expedition Progress Banner */}
      <div className="w-full rounded-xl bg-primary text-on-primary px-gutter-lg sm:px-gutter-xl py-gutter-md shadow-[0_12px_32px_-8px_rgba(13,148,136,0.28)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-tamil text-[20px] sm:text-[24px] font-bold">
            {mode === 'seerah' ? 'நபி (ஸல்) வாழ்க்கை வரலாற்றுப் பயணம்' : '25 நபிமார்கள் வரலாற்றுப் பாதை'}
          </h2>
          <p className="font-tamil text-[14px] text-primary-container">
            ஒளிரும் தங்கப் படியைத் தொட்டு கதை படித்து வினாவுக்குப் பதிலளித்து முன்னேறுங்கள்!
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <span className="inline-flex items-center gap-1 bg-white/15 px-gutter-md py-1.5 rounded-full font-tamil text-label-sm font-bold tabular-nums">
            பயணம்: {completedIds.length} / {trail.length}
          </span>
          <span className="inline-flex items-center gap-1 bg-secondary text-on-secondary px-gutter-md py-1.5 rounded-full font-tamil text-label-sm font-bold shadow-[0_3px_0_#CA8100] tabular-nums">
            <span
              className="material-symbols-outlined text-[16px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              star
            </span>
            <span>+{starsEarnedThisRun}</span>
          </span>
        </div>
      </div>

      {/* Ornate Illustrated Map Scroll Board */}
      <div className="relative w-full rounded-xl bg-gradient-to-br from-[#FFFDF7] via-[#FEFCF6] to-[#FFEEDE]/75 border-2 border-[#0D9488]/30 border-b-4 border-b-[#0D9488]/40 p-2 sm:p-gutter-lg shadow-[0_16px_40px_-10px_rgba(13,148,136,0.18)] overflow-hidden">
        {/* Scroll Top & Bottom Decorative Gold Trim */}
        <div
          className="relative w-full overflow-hidden rounded-lg border border-warm-gold/40 bg-[#FFFDF7]/80"
          style={{ aspectRatio: `${viewBox.w} / ${viewBox.h}` }}
        >
          {/* SVG Map Background, Landscape Accents, Compass Rose & Winding Dotted Path */}
          <svg
            viewBox={`0 0 ${viewBox.w} ${viewBox.h}`}
            className="w-full h-full block"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="map-parchment-glow" cx="50%" cy="50%" r="60%">
                <stop offset="0%" stopColor="#FFFDF7" />
                <stop offset="70%" stopColor="#FEF9E7" />
                <stop offset="100%" stopColor="#F5EFE0" />
              </radialGradient>
            </defs>

            <rect x="0" y="0" width={viewBox.w} height={viewBox.h} fill="url(#map-parchment-glow)" />

            {/* Subtle Ornamental Corner Brackets */}
            <path d="M 16 42 L 16 16 L 42 16" fill="none" stroke="#0D9488" strokeOpacity="0.35" strokeWidth="3" />
            <path
              d={`M ${viewBox.w - 42} 16 L ${viewBox.w - 16} 16 L ${viewBox.w - 16} 42`}
              fill="none"
              stroke="#0D9488"
              strokeOpacity="0.35"
              strokeWidth="3"
            />
            <path
              d={`M 16 ${viewBox.h - 42} L 16 ${viewBox.h - 16} L 42 ${viewBox.h - 16}`}
              fill="none"
              stroke="#0D9488"
              strokeOpacity="0.35"
              strokeWidth="3"
            />
            <path
              d={`M ${viewBox.w - 42} ${viewBox.h - 16} L ${viewBox.w - 16} ${viewBox.h - 16} L ${viewBox.w - 16} ${viewBox.h - 42}`}
              fill="none"
              stroke="#0D9488"
              strokeOpacity="0.35"
              strokeWidth="3"
            />

            {/* Desert Dunes & Celestial Landscape Accents for Seerah Map */}
            {mode === 'seerah' && (
              <g opacity="0.5">
                <path d="M 20 460 Q 160 410, 310 460 T 620 460 T 790 445 L 800 500 L 0 500 Z" fill="#FDE68A" fillOpacity="0.45" />
                <path d="M 320 60 Q 400 20, 480 60" fill="none" stroke="#0D9488" strokeOpacity="0.2" strokeWidth="2" strokeDasharray="4 4" />
              </g>
            )}

            {/* Compass Rose ("திசைகள் - N/S/E/W") */}
            <g transform={`translate(${viewBox.w - 64}, 62)`}>
              <circle cx="0" cy="0" r="34" fill="#FFFDF7" fillOpacity="0.92" stroke="#0D9488" strokeWidth="2" />
              <circle cx="0" cy="0" r="27" fill="none" stroke="#F59E0B" strokeOpacity="0.5" strokeWidth="1" strokeDasharray="2 3" />
              <path d="M 0 -18 L 5 0 L 0 18 L -5 0 Z" fill="#F59E0B" />
              <path d="M -18 0 L 0 -5 L 18 0 L 0 5 Z" fill="#0D9488" />
              <circle cx="0" cy="0" r="3.5" fill="#FFFDF7" stroke="#006A61" strokeWidth="1.5" />
              <text x="0" y="-21" textAnchor="middle" fill="#006A61" style={{ fontSize: '9px', fontWeight: 800 }}>
                N
              </text>
              <text x="0" y="29" textAnchor="middle" fill="#006A61" style={{ fontSize: '9px', fontWeight: 800 }}>
                S
              </text>
              <text x="23" y="3" textAnchor="middle" fill="#006A61" style={{ fontSize: '9px', fontWeight: 800 }}>
                E
              </text>
              <text x="-23" y="3" textAnchor="middle" fill="#006A61" style={{ fontSize: '9px', fontWeight: 800 }}>
                W
              </text>
              <text
                x="0"
                y="46"
                textAnchor="middle"
                fill="#006A61"
                style={{ fontFamily: '"Noto Sans Tamil", sans-serif', fontSize: '9.5px', fontWeight: 700 }}
              >
                திசைகள்
              </text>
            </g>

            {/* Base Winding Path */}
            <path d={fullPathD} fill="none" stroke="#D8E5E2" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />

            {/* Dotted Golden Trail */}
            <path
              d={fullPathD}
              fill="none"
              stroke="#F59E0B"
              strokeOpacity="0.65"
              strokeWidth="4"
              strokeDasharray="8 10"
              strokeLinecap="round"
            />

            {/* Completed Emerald Trail */}
            {completedCoords.length > 1 && (
              <path
                d={completedPathD}
                fill="none"
                stroke="#0D9488"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>

          {/* Interactive Step Nodes Overlay */}
          {trail.map((step, idx) => {
            const coord = coords[idx];
            const isDone = completedIds.includes(step.id);
            const isCurrent = step.id === unlockedStepNumber && !journeyComplete;
            const isLocked = step.id > unlockedStepNumber;

            const leftPct = `${(coord.x / viewBox.w) * 100}%`;
            const topPct = `${(coord.y / viewBox.h) * 100}%`;

            return (
              <div
                key={step.id}
                style={{ left: leftPct, top: topPct }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center"
              >
                <button
                  type="button"
                  onClick={() => openStepModal(step)}
                  aria-label={step.name}
                  className={`relative flex items-center justify-center rounded-full border-2 transition-transform duration-state-change focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/40 ${
                    mode === 'seerah'
                      ? 'w-11 h-11 min-[420px]:w-13 min-[420px]:h-13 sm:w-16 sm:h-16'
                      : 'w-7 h-7 min-[420px]:w-9 min-[420px]:h-9 sm:w-11 sm:h-11'
                  } ${
                    isDone
                      ? 'bg-[#0D9488] border-[#FFFDF7] text-white shadow-[0_4px_0_#005049] hover:scale-105 cursor-pointer'
                      : isCurrent
                      ? 'bg-[#F59E0B] border-[#FFFDF7] text-[#2A1700] shadow-[0_0_0_6px_rgba(245,158,11,0.28),0_4px_0_#CA8100] animate-pulse hover:scale-110 cursor-pointer'
                      : 'bg-surface-container-high border-outline-variant text-on-surface-variant/60 cursor-not-allowed'
                  }`}
                >
                  {mode === 'seerah' ? (
                    <MilestoneIcon type={step.icon} className="w-6 h-6 sm:w-8 sm:h-8" />
                  ) : step.badge ? (
                    <MilestoneIcon type={step.icon} className="w-4 h-4 sm:w-6 sm:h-6" />
                  ) : (
                    <span className="font-label text-[10px] sm:text-[13px] font-extrabold">
                      {step.id}
                    </span>
                  )}

                  {/* Step Number / Check Mini Badge */}
                  <span
                    className={`absolute -top-1.5 -right-1.5 w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center text-[9px] sm:text-[10px] font-extrabold border border-white ${
                      isDone
                        ? 'bg-[#006A61] text-white'
                        : isCurrent
                        ? 'bg-[#121E1C] text-[#FDE68A]'
                        : 'bg-outline-variant text-on-surface-variant'
                    }`}
                  >
                    {isDone ? '✓' : isLocked ? '•' : step.id}
                  </span>
                </button>

                {/* Concise Map Label */}
                <span
                  className={`mt-1 px-1.5 py-0.5 rounded-md font-tamil font-bold text-center leading-tight pointer-events-none max-w-[78px] sm:max-w-[125px] truncate ${
                    mode === 'seerah'
                      ? 'text-[9px] sm:text-[11px] bg-white/90 text-on-surface shadow-xs'
                      : 'hidden min-[440px]:block text-[9px] sm:text-[10px] bg-white/85 text-on-surface'
                  }`}
                >
                  {step.name.split(' (')[0]}
                </span>
              </div>
            );
          })}

          {/* Animated Walker Avatar */}
          {!journeyComplete && walkerCoord && (
            <div
              aria-hidden="true"
              style={{
                left: `${(walkerCoord.x / viewBox.w) * 100}%`,
                top: `${(walkerCoord.y / viewBox.h) * 100}%`,
              }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-[125%] z-20 transition-all duration-700 ease-out"
            >
              <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-primary text-secondary border-2 border-white shadow-[0_6px_14px_rgba(0,106,97,0.4)] flex items-center justify-center animate-bounce">
                <span className="material-symbols-outlined text-[18px] sm:text-[22px]" aria-hidden="true">
                  hiking
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Current Step Action Bar / Journey Complete Banner */}
      {journeyComplete ? (
        <article className="w-full rounded-xl bg-secondary-container border-2 border-warm-gold border-b-4 border-b-[#CA8100] px-gutter-lg sm:px-gutter-xl py-gutter-lg shadow-[0_12px_32px_-8px_rgba(245,158,11,0.25)] flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md text-center sm:text-left">
            <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-secondary text-on-secondary shadow-[0_4px_0_#CA8100] shrink-0">
              <span
                className="material-symbols-outlined text-[30px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                emoji_events
              </span>
            </span>
            <div className="flex flex-col gap-0.5">
              <h3 className="font-tamil text-[20px] sm:text-[22px] font-bold text-on-secondary-container">
                வாழ்த்துகள்! பயணத்தை வெற்றிகரமாக நிறைவு செய்துவிட்டீர்கள்!
              </h3>
              <p className="font-tamil text-[15px] text-on-secondary-container/85">
                +{completionBonus} போனஸ் நட்சத்திரங்கள் உட்பட மொத்தம் +{starsEarnedThisRun} நட்சத்திரங்கள் பெற்றுள்ளீர்கள்!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => resetMode(mode)}
              className="px-gutter-lg py-gutter-sm rounded-full bg-surface-container text-on-surface-variant font-tamil text-[14px] font-bold border border-outline-variant hover:bg-primary-container/40 cursor-pointer"
            >
              மீண்டும் விளையாடு
            </button>
            <button
              type="button"
              onClick={() => resetMode(mode === 'seerah' ? 'prophets' : 'seerah')}
              className="px-gutter-lg py-gutter-sm rounded-full bg-secondary text-on-secondary font-tamil text-[14px] font-bold shadow-[0_4px_0_#CA8100] hover:brightness-105 cursor-pointer"
            >
              {mode === 'seerah' ? '25 நபிமார்கள் பாதை →' : 'நபி (ஸல்) வரலாறு →'}
            </button>
          </div>
        </article>
      ) : (
        currentStep && (
          <div className="w-full rounded-xl bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 px-gutter-lg py-gutter-md shadow-[0_8px_24px_-6px_rgba(13,148,136,0.12)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <div className="w-12 h-12 rounded-full bg-primary-container flex items-center justify-center shrink-0">
                <MilestoneIcon type={currentStep.icon} className="w-7 h-7" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-tamil text-[12px] font-bold text-primary">
                  அடுத்த படி ({currentStep.id} / {trail.length})
                </span>
                <p className="font-tamil text-[17px] sm:text-[19px] font-bold text-on-surface">
                  {currentStep.name}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openStepModal(currentStep)}
              className="ml-auto sm:ml-0 inline-flex items-center justify-center gap-gutter-xs bg-secondary text-on-secondary font-tamil text-[15px] font-bold px-gutter-xl py-gutter-sm rounded-full shadow-[0_4px_0_#CA8100] hover:brightness-105 active:translate-y-0.5 transition-transform duration-state-change cursor-pointer shrink-0"
            >
              <span>இந்தப் படியைத் திற →</span>
            </button>
          </div>
        )
      )}

      {/* Illustrated Milestone Popup Modal */}
      {activeStep && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/45 px-gutter-md py-gutter-lg overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="milestone-modal-title"
          onClick={() => setSelectedStepId(null)}
        >
          <article
            className="w-full max-w-lg bg-surface-container border-2 border-outline-variant border-b-4 border-b-deep-emerald-teal/30 rounded-xl p-gutter-lg sm:p-gutter-xl shadow-[0_20px_50px_-12px_rgba(13,148,136,0.3)] flex flex-col gap-gutter-md my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Row */}
            <div className="flex items-start justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                {modalStep === 'explanation' && (
                  <div className="w-12 h-12 rounded-full bg-primary-container flex items-center justify-center shrink-0">
                    <MilestoneIcon type={activeStep.icon} className="w-8 h-8" />
                  </div>
                )}
                <div className="flex flex-col">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-tamil text-[11px] font-bold">
                      படி {activeStep.id} / {trail.length}
                    </span>
                    {modalStep === 'explanation' && (activeStep.year || activeStep.badge) && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-tamil text-[11px] font-bold">
                        {activeStep.year || activeStep.badge}
                      </span>
                    )}
                    {modalStep === 'explanation' && completedIds.includes(activeStep.id) && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#E6FAF6] text-[#006A61] font-tamil text-[11px] font-bold">
                        ✓ முடித்த படி
                      </span>
                    )}
                  </div>
                  <h3 id="milestone-modal-title" className="font-tamil text-[19px] sm:text-[21px] font-bold text-on-surface pt-1">
                    {activeStep.name}
                  </h3>
                  {modalStep === 'explanation' && (
                    <p className="font-label text-[12px] font-semibold text-primary">
                      {activeStep.subtitle}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedStepId(null)}
                aria-label="மூடு"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-high text-on-surface-variant hover:bg-primary-container/50 cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {modalStep === 'explanation' ? (
              <>
                {/* View 1: Explanation Only (Story Narrative & Fact Box) */}
                <p className="font-tamil text-[15px] sm:text-[16px] text-on-surface leading-relaxed">
                  {activeStep.desc}
                </p>

                <div className="rounded-lg bg-secondary-container/70 border border-warm-gold/40 px-gutter-md py-gutter-sm">
                  <p className="font-tamil text-[14px] font-semibold text-on-secondary-container">
                    <span className="font-bold">அறிந்து கொள்ளுங்கள்: </span>
                    {activeStep.fact}
                  </p>
                </div>

                {activeStep.quiz ? (
                  <button
                    type="button"
                    onClick={() => {
                      playSfx('tap');
                      setModalStep('question');
                    }}
                    className="w-full inline-flex items-center justify-center gap-gutter-xs bg-primary text-on-primary font-tamil text-[16px] font-bold px-gutter-xl py-gutter-sm rounded-full shadow-[0_4px_0_#005049] hover:brightness-105 active:translate-y-0.5 transition-transform duration-state-change cursor-pointer"
                  >
                    <span>அடுத்து: கேள்விக்குப் பதிலளி →</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => completeMilestone(activeStep)}
                    className="w-full inline-flex items-center justify-center gap-gutter-xs bg-secondary text-on-secondary font-tamil text-[16px] font-bold px-gutter-xl py-gutter-sm rounded-full shadow-[0_4px_0_#CA8100] hover:brightness-105 active:translate-y-0.5 transition-transform duration-state-change cursor-pointer"
                  >
                    <span>அடுத்த படிக்கு முன்னேறு →</span>
                  </button>
                )}
              </>
            ) : (
              /* View 2: Question Only (Hide Story & Fact Box) */
              <div className="flex flex-col gap-gutter-sm pt-gutter-xs border-t border-outline-variant/60">
                <p className="font-tamil text-[17px] sm:text-[18px] font-bold text-on-surface leading-relaxed">
                  {activeStep.quiz?.q}
                </p>

                <div className="flex flex-col gap-2">
                  {shuffledOptions.map((option, idx) => {
                    const isSelected = selectedOption === option;
                    const isCorrectOption = option === activeStep.quiz?.a;

                    let btnStyle =
                      'bg-surface-container-low border-outline-variant hover:border-deep-emerald-teal text-on-surface cursor-pointer';
                    if (quizSolved && isCorrectOption) {
                      btnStyle = 'bg-[#0D9488] border-[#006A61] text-white';
                    } else if (isSelected && !isCorrectOption) {
                      btnStyle = 'bg-[#FEE2E2] border-[#BA1A1A] text-[#BA1A1A]';
                    }

                    return (
                      <button
                        key={`${activeStep.id}-opt-${idx}`}
                        type="button"
                        disabled={quizSolved}
                        onClick={() => handleSelectQuizOption(option)}
                        className={`w-full min-h-[48px] text-left rounded-xl border border-b-4 px-gutter-md py-2 font-tamil text-[14px] sm:text-[15px] font-semibold flex items-center justify-between gap-2 transition-colors duration-state-change ${btnStyle}`}
                      >
                        <span>{option}</span>
                        {quizSolved && isCorrectOption && (
                          <span className="material-symbols-outlined text-[20px] text-white shrink-0" aria-hidden="true">
                            check_circle
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedOption && !quizSolved && (
                  <p role="status" className="font-tamil text-[14px] font-bold text-[#BA1A1A]">
                    தவறான விடை — சரியான விடையைத் தேர்ந்தெடுத்து முன்னேறுங்கள்!
                  </p>
                )}

                {quizSolved && (
                  <div className="flex flex-col gap-gutter-xs pt-1">
                    <p role="status" className="font-tamil text-[14px] font-bold text-deep-emerald-teal">
                      சரியான விடை! அருமை! (+1 நட்சத்திரம்)
                    </p>
                    <button
                      type="button"
                      onClick={() => completeMilestone(activeStep)}
                      className="w-full inline-flex items-center justify-center gap-gutter-xs bg-secondary text-on-secondary font-tamil text-[16px] font-bold px-gutter-xl py-gutter-sm rounded-full shadow-[0_4px_0_#CA8100] hover:brightness-105 cursor-pointer"
                    >
                      <span>அடுத்த படிக்கு முன்னேறு →</span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    playSfx('tap');
                    if (!quizSolved) {
                      setSelectedOption(null);
                    }
                    setModalStep('explanation');
                  }}
                  className="self-start inline-flex items-center gap-1 font-tamil text-[13px] font-bold text-primary hover:underline pt-1 cursor-pointer"
                >
                  <span>← விளக்கத்தை மீண்டும் படி</span>
                </button>
              </div>
            )}
          </article>
        </div>
      )}
    </section>
  );
}
