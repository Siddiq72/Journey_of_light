import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppState } from '../context/AppContext';
import { TAMIL_QUIZ_CATEGORIES, TAMIL_QUIZ_QUESTIONS } from '../data/tamilQuizData';
import { useAudio } from '../hooks/useAudio';

const OPTION_LETTERS = ['அ', 'ஆ', 'இ', 'ஈ'];
const SPIN_DURATION_MS = 3500;
const SLICE_ANGLE = 360 / 8;

const SLICE_STYLES = [
  {
    id: 'prophets-history',
    fill: '#0D9488',
    textColor: '#FFFFFF',
    line1: 'நபிமார்கள்',
    line2: 'வரலாறு',
  },
  {
    id: 'quran-knowledge',
    fill: '#F59E0B',
    textColor: '#2A1700',
    line1: 'திருக்குர்ஆன்',
    line2: 'அறிவு',
  },
  {
    id: 'five-pillars',
    fill: '#EF4444',
    textColor: '#FFFFFF',
    line1: 'ஐம்பெரும்',
    line2: 'கடமைகள்',
  },
  {
    id: 'short-duas',
    fill: '#3B82F6',
    textColor: '#FFFFFF',
    line1: 'சிறு',
    line2: 'துஆக்கள்',
  },
  {
    id: 'companions',
    fill: '#8B5CF6',
    textColor: '#FFFFFF',
    line1: 'நபித்தோழர்கள்',
    line2: '(ஸஹாபா)',
  },
  {
    id: 'good-manners',
    fill: '#10B981',
    textColor: '#FFFFFF',
    line1: 'நற்பண்புகள்',
    line2: '& ஒழுக்கம்',
  },
  {
    id: 'islamic-months',
    fill: '#EC4899',
    textColor: '#FFFFFF',
    line1: 'இஸ்லாமிய',
    line2: 'மாதங்கள்',
  },
  {
    id: 'bonus-questions',
    fill: 'url(#spin-bonus-grad)',
    textColor: '#FFFDF7',
    line1: '★ போனஸ்',
    line2: 'கேள்வி ★',
    isBonus: true,
  },
];

function polarToCartesian(cx, cy, radius, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function createSlicePath(cx, cy, radius, startDeg, endDeg) {
  const start = polarToCartesian(cx, cy, radius, startDeg);
  const end = polarToCartesian(cx, cy, radius, endDeg);
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${radius} ${radius} 0 0 1 ${end.x} ${end.y} Z`;
}

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function SpinWheelThumbnail() {
  const cx = 160;
  const cy = 122;
  const radius = 86;

  return (
    <svg
      viewBox="0 0 320 240"
      className="w-full h-full block bg-surface-container-low"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="spin-thumb-glow" cx="50%" cy="50%" r="52%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.65" />
          <stop offset="60%" stopColor="#0D9488" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#FFFDF7" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="spin-thumb-bonus" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="320" height="240" fill="#FFFDF7" />
      <circle cx={cx} cy={cy} r="108" fill="url(#spin-thumb-glow)" />

      {/* Outer Rim */}
      <circle cx={cx} cy={cy} r={radius + 6} fill="#006A61" stroke="#F59E0B" strokeWidth="3" />

      {/* 8 Vibrant Slices */}
      {SLICE_STYLES.map((slice, idx) => {
        const startDeg = idx * SLICE_ANGLE - 22.5 - 90;
        const endDeg = idx * SLICE_ANGLE + 22.5 - 90;
        const fill = slice.isBonus ? 'url(#spin-thumb-bonus)' : slice.fill;
        return (
          <path
            key={slice.id}
            d={createSlicePath(cx, cy, radius, startDeg, endDeg)}
            fill={fill}
            stroke="#FFFDF7"
            strokeWidth="2"
          />
        );
      })}

      {/* Center Hub */}
      <circle cx={cx} cy={cy} r="20" fill="#FFFDF7" stroke="#F59E0B" strokeWidth="4" />
      <circle cx={cx} cy={cy} r="8" fill="#0D9488" />

      {/* Top Pointer */}
      <polygon points="160,42 149,18 171,18" fill="#F59E0B" stroke="#92400E" strokeWidth="2" strokeLinejoin="round" />

      {/* Sparkle stars */}
      <path d="M 52 54 L 54.5 61 L 61.5 63.5 L 54.5 66 L 52 73 L 49.5 66 L 42.5 63.5 L 49.5 61 Z" fill="#F59E0B" />
      <path d="M 268 54 L 270.5 61 L 277.5 63.5 L 270.5 66 L 268 73 L 265.5 66 L 258.5 63.5 L 265.5 61 Z" fill="#0D9488" />
    </svg>
  );
}

export default function SpinWheelQuizGame({ onRoundComplete, onResetModal }) {
  const { addStars } = useAppState();
  const { playSfx } = useAudio();

  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [activeCategory, setActiveCategory] = useState(null);
  const [activeQuestion, setActiveQuestion] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [sessionPoints, setSessionPoints] = useState(0);
  const [sessionStars, setSessionStars] = useState(0);
  const [spinsCompleted, setSpinsCompleted] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [showSummary, setShowSummary] = useState(false);

  const seenQuestionsByCategoryRef = useRef({});
  const spinTimeoutRef = useRef(null);
  const tickTimeoutsRef = useRef([]);

  const clearSpinTimers = useCallback(() => {
    if (spinTimeoutRef.current) {
      clearTimeout(spinTimeoutRef.current);
      spinTimeoutRef.current = null;
    }
    tickTimeoutsRef.current.forEach((timerId) => clearTimeout(timerId));
    tickTimeoutsRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearSpinTimers();
    };
  }, [clearSpinTimers]);

  const pickUnplayedQuestion = useCallback((categoryId) => {
    const pool = TAMIL_QUIZ_QUESTIONS.filter((q) => q.categoryId === categoryId);
    const seenIds = seenQuestionsByCategoryRef.current[categoryId] || [];
    let available = pool.filter((q) => !seenIds.includes(q.id));

    if (available.length === 0) {
      seenQuestionsByCategoryRef.current[categoryId] = [];
      available = pool;
    }

    const picked = available[Math.floor(Math.random() * available.length)];
    seenQuestionsByCategoryRef.current[categoryId] = [
      ...(seenQuestionsByCategoryRef.current[categoryId] || []),
      picked.id,
    ];

    return {
      ...picked,
      shuffledOptions: shuffleArray(picked.options),
    };
  }, []);

  const scheduleTickSounds = useCallback(() => {
    const tickDelays = [
      120, 220, 320, 430, 550, 680, 820, 970, 1140, 1320, 1520, 1740, 1980, 2250, 2550, 2900, 3250,
    ];
    tickTimeoutsRef.current = tickDelays.map((delay) =>
      setTimeout(() => {
        playSfx('tick');
      }, delay)
    );
  }, [playSfx]);

  const handleSpin = () => {
    if (isSpinning || activeQuestion !== null || showSummary) return;

    clearSpinTimers();
    onResetModal?.();
    playSfx('tap');
    setIsSpinning(true);
    setActiveCategory(null);
    setSelectedOption(null);

    const targetIndex = Math.floor(Math.random() * TAMIL_QUIZ_CATEGORIES.length);
    const winningCategory = TAMIL_QUIZ_CATEGORIES[targetIndex];

    // Keep slice center comfortably inside the 45-degree wedge under top pointer
    const jitter = (Math.random() - 0.5) * 26;
    const desiredMod = (360 - targetIndex * SLICE_ANGLE + jitter + 360) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const deltaMod = (desiredMod - currentMod + 360) % 360;
    const extraTurns = (4 + Math.floor(Math.random() * 3)) * 360;
    const nextRotation = rotation + extraTurns + deltaMod;

    setRotation(nextRotation);
    scheduleTickSounds();

    spinTimeoutRef.current = setTimeout(() => {
      clearSpinTimers();
      setIsSpinning(false);
      setActiveCategory(winningCategory);
      setActiveQuestion(pickUnplayedQuestion(winningCategory.id));
      playSfx(winningCategory.id === 'bonus-questions' ? 'star' : 'correct');
    }, SPIN_DURATION_MS);
  };

  const hasAnswered = selectedOption !== null;
  const isBonusRound = activeCategory?.id === 'bonus-questions';
  const isCorrect = hasAnswered && selectedOption === activeQuestion?.correctAnswer;

  const handleSelectOption = (option) => {
    if (!activeQuestion || hasAnswered) return;
    setSelectedOption(option);
    setSpinsCompleted((prev) => prev + 1);

    if (option === activeQuestion.correctAnswer) {
      const earnedPoints = isBonusRound ? 20 : 10;
      const earnedStars = isBonusRound ? 2 : 1;
      setSessionPoints((prev) => prev + earnedPoints);
      setSessionStars((prev) => prev + earnedStars);
      setCorrectCount((prev) => prev + 1);
      addStars(earnedStars);
      playSfx(isBonusRound ? 'star' : 'correct');
    } else {
      playSfx('wrong');
    }
  };

  const handleSpinAgain = () => {
    playSfx('tap');
    setActiveQuestion(null);
    setActiveCategory(null);
    setSelectedOption(null);
  };

  const handleFinishSession = () => {
    clearSpinTimers();
    playSfx(sessionStars > 0 ? 'star' : 'tap');
    setActiveQuestion(null);
    setActiveCategory(null);
    setSelectedOption(null);
    setShowSummary(true);

    onRoundComplete?.({
      earnedStars: sessionStars,
      rewardTitle: 'மாஷா அல்லாஹ்!',
      rewardSubtitle: `மொத்த மதிப்பெண்: ${sessionPoints} புள்ளிகள் • நீங்கள் ${sessionStars} நட்சத்திரங்கள் பெற்றுள்ளீர்கள்`,
      playAgainLabel: 'மீண்டும் விளையாடு',
      onPlayAgain: handleRestartGame,
    });
  };

  const handleRestartGame = () => {
    clearSpinTimers();
    onResetModal?.();
    playSfx('tap');
    setIsSpinning(false);
    setActiveCategory(null);
    setActiveQuestion(null);
    setSelectedOption(null);
    setSessionPoints(0);
    setSessionStars(0);
    setSpinsCompleted(0);
    setCorrectCount(0);
    setShowSummary(false);
    seenQuestionsByCategoryRef.current = {};
  };

  // Summary Screen
  if (showSummary) {
    return (
      <section lang="ta" className="w-full max-w-xl flex flex-col items-center font-['Noto_Sans_Tamil']">
        <article className="w-full bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl px-gutter-xl py-section shadow-[0_12px_32px_-8px_rgba(13,148,136,0.12)] flex flex-col items-center text-center gap-gutter-lg">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-secondary text-on-secondary shadow-[0_5px_0_#CA8100]">
            <span
              className="material-symbols-outlined text-[42px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              emoji_events
            </span>
          </div>

          <div className="flex flex-col items-center gap-gutter-sm">
            <h2 className="font-tamil text-[28px] font-bold text-on-surface">
              மாஷா அல்லாஹ்!
            </h2>
            <p className="font-tamil text-[18px] font-semibold text-primary text-balance">
              வாழ்த்துகள்! நீங்கள் {sessionStars} நட்சத்திரங்கள் பெற்றுள்ளீர்கள்
            </p>
          </div>

          <div className="w-full grid grid-cols-3 gap-gutter-sm">
            <div className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col items-center gap-1">
              <span className="font-tamil text-[12px] text-on-surface-variant">மொத்த மதிப்பெண்</span>
              <span className="font-label text-[22px] font-extrabold text-primary tabular-nums">
                {sessionPoints}
              </span>
            </div>
            <div className="rounded-xl bg-secondary-container border border-warm-gold/50 p-gutter-md flex flex-col items-center gap-1">
              <span className="font-tamil text-[12px] text-on-secondary-container">நட்சத்திரங்கள்</span>
              <span className="font-label text-[22px] font-extrabold text-on-secondary-container tabular-nums">
                {sessionStars}
              </span>
            </div>
            <div className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col items-center gap-1">
              <span className="font-tamil text-[12px] text-on-surface-variant">சரியானவை</span>
              <span className="font-label text-[22px] font-extrabold text-deep-emerald-teal tabular-nums">
                {correctCount}/{spinsCompleted}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRestartGame}
            className="inline-flex items-center justify-center gap-gutter-xs bg-secondary text-on-secondary font-tamil text-[16px] font-bold px-gutter-xl py-gutter-md rounded-full shadow-[0_5px_0_#CA8100] hover:brightness-105 active:translate-y-0.5 transition-transform duration-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              replay
            </span>
            <span>மீண்டும் விளையாடு</span>
          </button>
        </article>
      </section>
    );
  }

  const cx = 210;
  const cy = 210;
  const radius = 184;

  return (
    <section lang="ta" className="w-full max-w-5xl flex flex-col gap-gutter-lg font-['Noto_Sans_Tamil']">
      {/* Top Banner + Session Scoreboard */}
      <div className="w-full rounded-xl bg-primary text-on-primary px-gutter-lg sm:px-gutter-xl py-gutter-lg shadow-[0_12px_32px_-8px_rgba(13,148,136,0.28)] flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <h2 className="font-tamil text-[22px] sm:text-[26px] font-bold leading-snug">
            இஸ்லாமிய அறிவுப் புதிர் சுழல் சக்கரம்
          </h2>
          <p className="font-tamil text-body-md text-primary-container">
            சக்கரத்தைச் சுழற்றி கேள்விக்குப் பதிலளித்து புள்ளிகளும் நட்சத்திரங்களும் பெறுங்கள்!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
          <div className="inline-flex items-center gap-1.5 bg-white/15 px-gutter-md py-1.5 rounded-full font-tamil text-label-sm font-bold tabular-nums">
            <span>சுற்றுகள்: {spinsCompleted}</span>
          </div>
          <div className="inline-flex items-center gap-1.5 bg-white/15 px-gutter-md py-1.5 rounded-full font-tamil text-label-sm font-bold tabular-nums">
            <span>மொத்த மதிப்பெண்: {sessionPoints}</span>
          </div>
          <div className="inline-flex items-center gap-1 bg-secondary text-on-secondary px-gutter-md py-1.5 rounded-full font-tamil text-label-sm font-bold shadow-[0_3px_0_#CA8100] tabular-nums">
            <span
              className="material-symbols-outlined text-[16px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              star
            </span>
            <span>+{sessionStars}</span>
          </div>
        </div>
      </div>

      {/* Main Play Stage: Spin Wheel + Question Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center">
        {/* Left/Center: 8-Slice Interactive SVG Spin Wheel */}
        <div className="lg:col-span-6 flex flex-col items-center gap-gutter-md">
          <div className="relative w-full max-w-[380px] sm:max-w-[420px] aspect-square flex items-center justify-center">
            {/* Fixed Top Pointer Arrow */}
            <div
              aria-hidden="true"
              className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 pointer-events-none drop-shadow-[0_4px_6px_rgba(18,30,28,0.28)]"
            >
              <svg width="40" height="44" viewBox="0 0 40 44" fill="none">
                <path
                  d="M20 42L5 12C3.5 9 5.7 5 9 5H31C34.3 5 36.5 9 35 12L20 42Z"
                  fill="#F59E0B"
                  stroke="#FFFDF7"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <circle cx="20" cy="14" r="4" fill="#FFFDF7" />
              </svg>
            </div>

            {/* Rotating Wheel Container */}
            <div
              className="w-full h-full will-change-transform"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: isSpinning
                  ? `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.12, 0.85, 0.18, 1)`
                  : 'none',
              }}
            >
              <svg
                viewBox="0 0 420 420"
                className="w-full h-full block drop-shadow-[0_16px_32px_rgba(13,148,136,0.2)]"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient id="spin-bonus-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#F59E0B" />
                    <stop offset="55%" stopColor="#D97706" />
                    <stop offset="100%" stopColor="#0D9488" />
                  </linearGradient>
                  <linearGradient id="spin-rim-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FDE68A" />
                    <stop offset="50%" stopColor="#F59E0B" />
                    <stop offset="100%" stopColor="#B45309" />
                  </linearGradient>
                </defs>

                {/* Outer Decorative Rim */}
                <circle cx={cx} cy={cy} r={radius + 14} fill="#006A61" stroke="url(#spin-rim-grad)" strokeWidth="5" />

                {/* 16 Decorative Rim Dots */}
                {Array.from({ length: 16 }, (_, dotIdx) => {
                  const pt = polarToCartesian(cx, cy, radius + 7, dotIdx * 22.5);
                  return (
                    <circle
                      key={dotIdx}
                      cx={pt.x}
                      cy={pt.y}
                      r={dotIdx % 2 === 0 ? 3.5 : 2.2}
                      fill={dotIdx % 2 === 0 ? '#FDE68A' : '#B3FFF3'}
                    />
                  );
                })}

                {/* 8 Equal 45-degree Category Slices */}
                {SLICE_STYLES.map((slice, idx) => {
                  const startDeg = idx * SLICE_ANGLE - 22.5 - 90;
                  const endDeg = idx * SLICE_ANGLE + 22.5 - 90;
                  const centerDeg = idx * SLICE_ANGLE - 90;
                  const isLeftHalf = idx >= 5;
                  const labelRotation = isLeftHalf ? centerDeg + 180 : centerDeg;
                  const radialX = isLeftHalf ? -114 : 114;

                  return (
                    <g key={slice.id}>
                      <path
                        d={createSlicePath(cx, cy, radius, startDeg, endDeg)}
                        fill={slice.fill}
                        stroke="#FFFDF7"
                        strokeWidth="2.5"
                      />

                      {slice.isBonus && (
                        <path
                          d={createSlicePath(cx, cy, radius - 4, startDeg + 1.2, endDeg - 1.2)}
                          fill="none"
                          stroke="#FDE68A"
                          strokeWidth="2"
                          strokeDasharray="5 4"
                        />
                      )}

                      <g transform={`translate(${cx}, ${cy}) rotate(${labelRotation})`}>
                        <text
                          x={radialX}
                          y="-4"
                          textAnchor="middle"
                          fill={slice.textColor}
                          style={{
                            fontFamily: '"Noto Sans Tamil", sans-serif',
                            fontSize: '11.5px',
                            fontWeight: 700,
                          }}
                        >
                          <tspan x={radialX} dy="0">
                            {slice.line1}
                          </tspan>
                          <tspan x={radialX} dy="15">
                            {slice.line2}
                          </tspan>
                        </text>
                      </g>
                    </g>
                  );
                })}

                {/* Center Hub Ring */}
                <circle cx={cx} cy={cy} r="44" fill="#FFFDF7" stroke="#F59E0B" strokeWidth="5" />
                <circle cx={cx} cy={cy} r="35" fill="#006A61" />
              </svg>
            </div>

            {/* Tappable Central Hub Pin */}
            <button
              type="button"
              onClick={handleSpin}
              disabled={isSpinning || activeQuestion !== null}
              aria-label="சக்கரத்தைச் சுழற்று"
              className={`absolute z-10 w-16 h-16 rounded-full flex items-center justify-center font-tamil text-[12px] font-bold transition-transform duration-state-change focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-warm-gold/50 ${
                isSpinning || activeQuestion !== null
                  ? 'bg-primary text-secondary opacity-85 cursor-default'
                  : 'bg-secondary text-on-secondary shadow-[0_4px_0_#CA8100] hover:scale-105 active:scale-95 cursor-pointer'
              }`}
            >
              <span>சுழற்று</span>
            </button>
          </div>

          {/* Primary Spin CTA + Finish Session Button */}
          <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
            <button
              type="button"
              onClick={handleSpin}
              disabled={isSpinning || activeQuestion !== null}
              className={`inline-flex items-center justify-center gap-gutter-xs font-tamil text-[16px] sm:text-[18px] font-bold px-gutter-xl py-gutter-md rounded-full transition-all duration-state-change focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 ${
                isSpinning || activeQuestion !== null
                  ? 'bg-surface-container-high text-on-surface-variant border border-outline-variant opacity-60 cursor-not-allowed'
                  : 'bg-secondary text-on-secondary shadow-[0_6px_0_#CA8100,0_14px_28px_-4px_rgba(245,158,11,0.38)] hover:brightness-105 active:translate-y-1 active:shadow-[0_2px_0_#CA8100] cursor-pointer'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                casino
              </span>
              <span>சக்கரத்தைச் சுழற்று (Spin Wheel)</span>
            </button>

            {spinsCompleted > 0 && !isSpinning && (
              <button
                type="button"
                onClick={handleFinishSession}
                className="inline-flex items-center justify-center gap-gutter-xs bg-surface-container hover:bg-primary-container/50 text-primary font-tamil text-[14px] font-bold px-gutter-lg py-gutter-md rounded-full border border-outline-variant transition-colors duration-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  flag
                </span>
                <span>ஆட்டத்தை முடி (Finish &amp; Collect)</span>
              </button>
            )}
          </div>
        </div>

        {/* Right: Active Question Card or Ready Prompt */}
        <div className="lg:col-span-6 w-full">
          {activeQuestion && activeCategory ? (
            <article className="w-full bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl p-gutter-lg sm:p-gutter-xl shadow-[0_12px_32px_-8px_rgba(13,148,136,0.14)] flex flex-col gap-gutter-md">
              {/* Winning Category Banner + Points/Stars Reward Badge */}
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
                  <span className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded-full bg-primary-container text-on-primary-container font-tamil text-label-sm font-bold">
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      {activeCategory.icon}
                    </span>
                    <span>
                      {activeCategory.number}. {activeCategory.title}
                    </span>
                  </span>

                  {isBonusRound ? (
                    <span className="inline-flex items-center gap-1 px-gutter-md py-1.5 rounded-full bg-secondary text-on-secondary font-tamil text-[12px] font-bold shadow-[0_3px_0_#CA8100]">
                      <span
                        className="material-symbols-outlined text-[15px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        auto_awesome
                      </span>
                      <span>போனஸ் சுற்று! இரட்டை மதிப்பெண் (20 புள்ளிகள் / 2 நட்சத்திரங்கள்)</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-gutter-md py-1.5 rounded-full bg-secondary-container text-on-secondary-container font-tamil text-[12px] font-bold">
                      <span>10 புள்ளிகள் / 1 நட்சத்திரம்</span>
                    </span>
                  )}
                </div>

                <h3 className="font-tamil text-[19px] sm:text-[22px] font-bold text-on-surface leading-relaxed pt-gutter-xs text-pretty">
                  {activeQuestion.question}
                </h3>
              </div>

              {/* 4 Shuffled Tamil Multiple-Choice Buttons */}
              <div className="flex flex-col gap-gutter-sm">
                {activeQuestion.shuffledOptions.map((option, idx) => {
                  const isSelected = selectedOption === option;
                  const isCorrectOption = option === activeQuestion.correctAnswer;

                  let buttonClasses =
                    'bg-surface-container hover:border-deep-emerald-teal hover:bg-primary-container/25 text-on-surface border-outline-variant border-b-4';
                  let badgeClasses =
                    'bg-surface-container-high text-on-surface-variant border-outline-variant';

                  if (hasAnswered) {
                    if (isCorrectOption) {
                      buttonClasses =
                        'bg-[#0D9488] text-white border-[#006A61] border-b-4 shadow-[0_4px_12px_-2px_rgba(13,148,136,0.3)]';
                      badgeClasses = 'bg-white/20 text-white border-white/30';
                    } else if (isSelected && !isCorrectOption) {
                      buttonClasses = 'bg-[#FEE2E2] text-[#BA1A1A] border-[#BA1A1A] border-b-4';
                      badgeClasses = 'bg-[#BA1A1A] text-white border-[#BA1A1A]';
                    } else {
                      buttonClasses =
                        'bg-surface-container-low text-on-surface-variant/65 border-outline-variant/70';
                      badgeClasses =
                        'bg-surface-container-high text-on-surface-variant/60 border-outline-variant/70';
                    }
                  }

                  return (
                    <button
                      key={`${activeQuestion.id}-${idx}`}
                      type="button"
                      disabled={hasAnswered}
                      onClick={() => handleSelectOption(option)}
                      className={`w-full min-h-[56px] text-left rounded-xl border px-gutter-md py-gutter-sm transition-all duration-state-change flex items-center justify-between gap-gutter-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 ${
                        hasAnswered ? 'cursor-default' : 'cursor-pointer active:translate-y-0.5'
                      } ${buttonClasses}`}
                    >
                      <div className="flex items-center gap-gutter-sm">
                        <span
                          className={`inline-flex items-center justify-center w-8 h-8 rounded-full border font-tamil font-bold text-[14px] shrink-0 ${badgeClasses}`}
                        >
                          {OPTION_LETTERS[idx]}
                        </span>
                        <span className="font-tamil text-[15px] sm:text-[17px] font-medium leading-relaxed">
                          {option}
                        </span>
                      </div>

                      {hasAnswered && isCorrectOption && (
                        <span className="material-symbols-outlined text-[22px] text-white shrink-0" aria-hidden="true">
                          check_circle
                        </span>
                      )}
                      {hasAnswered && isSelected && !isCorrectOption && (
                        <span className="material-symbols-outlined text-[22px] text-[#BA1A1A] shrink-0" aria-hidden="true">
                          cancel
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Feedback & Spin Again Button */}
              {hasAnswered && (
                <div className="pt-gutter-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm border-t border-outline-variant/60">
                  <p
                    role="status"
                    aria-live="polite"
                    className={`font-tamil text-[15px] font-bold ${
                      isCorrect ? 'text-deep-emerald-teal' : 'text-[#BA1A1A]'
                    }`}
                  >
                    {isCorrect
                      ? isBonusRound
                        ? 'அருமை! போனஸ் +20 புள்ளிகள் & +2 நட்சத்திரங்கள்!'
                        : 'சரியான விடை! +10 புள்ளிகள் & +1 நட்சத்திரம்!'
                      : 'தவறான விடை — சரியான விடை பச்சை நிறத்தில் உள்ளது.'}
                  </p>

                  <button
                    type="button"
                    onClick={handleSpinAgain}
                    className="ml-auto inline-flex items-center justify-center gap-gutter-xs bg-secondary text-on-secondary font-tamil text-[15px] font-bold px-gutter-lg py-gutter-sm rounded-full shadow-[0_4px_0_#CA8100] hover:brightness-105 active:translate-y-0.5 transition-transform duration-state-change cursor-pointer shrink-0"
                  >
                    <span>மீண்டும் சுழற்று →</span>
                  </button>
                </div>
              )}
            </article>
          ) : (
            <article className="w-full bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl px-gutter-xl py-section shadow-[0_12px_32px_-8px_rgba(13,148,136,0.12)] flex flex-col items-center text-center gap-gutter-md">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-container text-primary">
                <span className="material-symbols-outlined text-[34px]" aria-hidden="true">
                  {isSpinning ? 'autorenew' : 'touch_app'}
                </span>
              </div>

              <h3 className="font-tamil text-[22px] font-bold text-on-surface">
                {isSpinning ? 'சக்கரம் சுழல்கிறது...' : 'சக்கரத்தைச் சுழற்றத் தயாரா?'}
              </h3>

              <p className="font-tamil text-body-md text-on-surface-variant max-w-md">
                {isSpinning
                  ? 'எந்த இஸ்லாமியப் பிரிவு வருகிறது என்று பார்ப்போம்!'
                  : 'சாதாரணப் பிரிவில் 10 புள்ளிகளும் (1 நட்சத்திரம்), "பரிசு / போனஸ் கேள்வி" பிரிவில் இரட்டை மதிப்பெண்ணும் (20 புள்ளிகள் / 2 நட்சத்திரங்கள்) பெறலாம்!'}
              </p>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
