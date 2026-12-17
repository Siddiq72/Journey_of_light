import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppState } from '../context/AppContext';
import { goodDeeds } from '../data/goodDeedsData';
import { useAudio } from '../hooks/useAudio';

const SPIN_DURATION_MS = 3500;
const SLICE_COUNT = goodDeeds.length;
const SLICE_ANGLE = 360 / SLICE_COUNT;

function getTodayStorageKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `jol_good_deeds_${y}-${m}-${d}`;
}

function readCompletedDeedsToday() {
  try {
    const raw = window.localStorage.getItem(getTodayStorageKey());
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCompletedDeedsToday(deedIds) {
  try {
    window.localStorage.setItem(getTodayStorageKey(), JSON.stringify(deedIds));
  } catch {
    // Ignore storage errors
  }
}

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

function splitTamilLabel(title) {
  const parts = title.split(' ');
  if (parts.length <= 1) return [title, ''];
  return [parts[0], parts.slice(1).join(' ')];
}

function DeedSvgIcon({ type, className = 'w-6 h-6' }) {
  switch (type) {
    case 'helping':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M8 18C8 14 11 11 15 11H19C22 11 24 13 24 16V18H8Z" fill="#FDE68A" />
          <path d="M6 19H26L23 25H9L6 19Z" fill="#0D9488" />
          <circle cx="16" cy="8" r="3" fill="#F59E0B" />
        </svg>
      );
    case 'dua':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M10 24C10 17 13 11 15.5 8V22H10V24Z" fill="#FDE68A" stroke="#92400E" strokeWidth="1.2" />
          <path d="M22 24C22 17 19 11 16.5 8V22H22V24Z" fill="#FDE68A" stroke="#92400E" strokeWidth="1.2" />
          <circle cx="16" cy="5.5" r="2" fill="#0D9488" />
        </svg>
      );
    case 'sadaqah':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="16" cy="14" r="7.5" fill="#F59E0B" stroke="#92400E" strokeWidth="1.3" />
          <circle cx="16" cy="14" r="4.5" fill="#FDE68A" />
          <path d="M8 23C11 20.5 21 20.5 24 23L22 27H10L8 23Z" fill="#0D9488" />
        </svg>
      );
    case 'smile':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="11" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
          <circle cx="12" cy="13.5" r="1.5" fill="#2A1700" />
          <circle cx="20" cy="13.5" r="1.5" fill="#2A1700" />
          <path d="M11.5 18.5C13 21 19 21 20.5 18.5" fill="none" stroke="#2A1700" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'clean':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M16 5L18.2 11.8L25 14L18.2 16.2L16 23L13.8 16.2L7 14L13.8 11.8Z" fill="#F59E0B" />
          <path d="M23 19L24 22L27 23L24 24L23 27L22 24L19 23L22 22Z" fill="#0D9488" />
        </svg>
      );
    case 'dhikr':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="9.5" fill="none" stroke="#0D9488" strokeWidth="2" strokeDasharray="3 3" />
          <circle cx="16" cy="6.5" r="2.5" fill="#F59E0B" />
          <circle cx="24" cy="12" r="2" fill="#0D9488" />
          <circle cx="22" cy="23" r="2" fill="#0D9488" />
          <circle cx="10" cy="23" r="2" fill="#0D9488" />
          <circle cx="8" cy="12" r="2" fill="#0D9488" />
        </svg>
      );
    case 'water':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M16 5C16 5 8.5 14.5 8.5 19.5C8.5 23.6 11.9 27 16 27C20.1 27 23.5 23.6 23.5 19.5C23.5 14.5 16 5 16 5Z" fill="#0EA5E9" />
          <path d="M12.5 19C12.5 21.5 14 23 16 23.5" fill="none" stroke="#FFFDF7" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'kindWords':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M6 9C6 7.3 7.3 6 9 6H23C24.7 6 26 7.3 26 9V19C26 20.7 24.7 22 23 22H14L9 26V22C7.3 22 6 20.7 6 19V9Z" fill="#0D9488" />
          <path d="M16 11.5C15 10.5 13 11 13 12.8C13 14.7 16 17.5 16 17.5C16 17.5 19 14.7 19 12.8C19 11 17 10.5 16 11.5Z" fill="#FDE68A" />
        </svg>
      );
    case 'surah':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M5 9C9.5 7 13 8 16 10.5C19 8 22.5 7 27 9V24C22.5 22 19 23 16 25.5C13 23 9.5 22 5 24V9Z" fill="#0D9488" />
          <path d="M7.5 11C10.5 9.8 13 10.5 15.2 12.2V22.5C13 21 10.5 20.5 7.5 21.5V11Z" fill="#FFFDF7" />
          <path d="M24.5 11C21.5 9.8 19 10.5 16.8 12.2V22.5C19 21 21.5 20.5 24.5 21.5V11Z" fill="#FEFCF6" />
        </svg>
      );
    case 'salam':
    default:
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            d="M15 6C9.5 6 5.5 10.5 5.5 16C5.5 21.5 9.5 26 15 26C17.4 26 19.5 25.2 21.2 23.8C18 24.5 14.8 23.4 12.8 21.2C10.1 18.2 10.1 13.5 12.8 10.5C14.8 8.3 18 7.2 21.2 7.9C19.5 6.5 17.4 6 15 6Z"
            fill="#F59E0B"
          />
          <path d="M22.5 10L23.5 12.8L26.3 13.8L23.5 14.8L22.5 17.6L21.5 14.8L18.7 13.8L21.5 12.8Z" fill="#0D9488" />
        </svg>
      );
  }
}

export function GoodDeedsWheelThumbnail() {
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
      <rect x="0" y="0" width="320" height="240" fill="#FFFDF7" />
      <circle cx={cx} cy={cy} r={radius + 6} fill="#006A61" stroke="#F59E0B" strokeWidth="3" />

      {goodDeeds.map((deed, idx) => {
        const startDeg = idx * SLICE_ANGLE - SLICE_ANGLE / 2 - 90;
        const endDeg = idx * SLICE_ANGLE + SLICE_ANGLE / 2 - 90;
        return (
          <path
            key={deed.id}
            d={createSlicePath(cx, cy, radius, startDeg, endDeg)}
            fill={deed.color}
            stroke="#FFFDF7"
            strokeWidth="2"
          />
        );
      })}

      <circle cx={cx} cy={cy} r="20" fill="#FFFDF7" stroke="#F59E0B" strokeWidth="4" />
      <circle cx={cx} cy={cy} r="8" fill="#0D9488" />
      <polygon points="160,42 149,18 171,18" fill="#F59E0B" stroke="#92400E" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export default function GoodDeedsWheelGame({ onRoundComplete, onResetModal }) {
  const { addStars } = useAppState();
  const { playSfx } = useAudio();

  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [landedDeed, setLandedDeed] = useState(null);
  const [justCompletedCurrent, setJustCompletedCurrent] = useState(false);
  const [completedIds, setCompletedIds] = useState(() => readCompletedDeedsToday());

  const spinTimeoutRef = useRef(null);
  const tickTimeoutsRef = useRef([]);

  const clearTimers = useCallback(() => {
    if (spinTimeoutRef.current) {
      clearTimeout(spinTimeoutRef.current);
      spinTimeoutRef.current = null;
    }
    tickTimeoutsRef.current.forEach((id) => clearTimeout(id));
    tickTimeoutsRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const scheduleTickSounds = useCallback(() => {
    const tickDelays = [
      110, 210, 310, 420, 540, 670, 810, 960, 1130, 1320, 1520, 1740, 1980, 2250, 2550, 2900, 3250,
    ];
    tickTimeoutsRef.current = tickDelays.map((delay) =>
      setTimeout(() => {
        playSfx('tick');
      }, delay)
    );
  }, [playSfx]);

  const handleSpin = () => {
    if (isSpinning) return;

    clearTimers();
    onResetModal?.();
    playSfx('tap');
    setIsSpinning(true);
    setLandedDeed(null);
    setJustCompletedCurrent(false);

    const targetIndex = Math.floor(Math.random() * SLICE_COUNT);
    const chosenDeed = goodDeeds[targetIndex];

    const jitter = (Math.random() - 0.5) * 20;
    const desiredMod = (360 - targetIndex * SLICE_ANGLE + jitter + 360) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const deltaMod = (desiredMod - currentMod + 360) % 360;
    const extraTurns = (4 + Math.floor(Math.random() * 3)) * 360;
    const nextRotation = rotation + extraTurns + deltaMod;

    setRotation(nextRotation);
    scheduleTickSounds();

    spinTimeoutRef.current = setTimeout(() => {
      clearTimers();
      setIsSpinning(false);
      setLandedDeed(chosenDeed);
      playSfx('correct');
    }, SPIN_DURATION_MS);
  };

  const handleCompleteDeed = () => {
    if (!landedDeed || justCompletedCurrent) return;

    playSfx('star');
    addStars(1);
    setJustCompletedCurrent(true);

    const nextCompleted = completedIds.includes(landedDeed.id)
      ? completedIds
      : [...completedIds, landedDeed.id];

    setCompletedIds(nextCompleted);
    saveCompletedDeedsToday(nextCompleted);

    if (nextCompleted.length === SLICE_COUNT) {
      onRoundComplete?.({
        earnedStars: 1,
        rewardTitle: 'மாஷா அல்லாஹ்!',
        rewardSubtitle: 'இன்றைய 10 நற்செயல்களையும் முழுமையாகச் செய்துவிட்டீர்கள்!',
        playAgainLabel: 'மீண்டும் சுழற்று',
        onPlayAgain: () => {
          onResetModal?.();
          handleSpin();
        },
      });
    }
  };

  const handleResetToday = () => {
    playSfx('tap');
    setCompletedIds([]);
    saveCompletedDeedsToday([]);
    setJustCompletedCurrent(false);
  };

  const cx = 210;
  const cy = 210;
  const radius = 184;

  return (
    <section lang="ta" className="w-full max-w-5xl flex flex-col gap-gutter-lg font-['Noto_Sans_Tamil']">
      {/* Top Banner */}
      <div className="w-full rounded-xl bg-primary text-on-primary px-gutter-lg sm:px-gutter-xl py-gutter-lg shadow-[0_12px_32px_-8px_rgba(13,148,136,0.28)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <h2 className="font-tamil text-[22px] sm:text-[26px] font-bold leading-snug">
            நன்மை சக்கரம்
          </h2>
          <p className="font-tamil text-body-md text-primary-container">
            சக்கரத்தைச் சுழற்றி இன்றைய அழகிய நற்செயலைச் செய்து நட்சத்திரம் பெறுங்கள்!
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 bg-secondary text-on-secondary px-gutter-md py-1.5 rounded-full font-tamil text-label-sm font-bold shadow-[0_3px_0_#CA8100] shrink-0 tabular-nums">
          <span
            className="material-symbols-outlined text-[16px]"
            style={{ fontVariationSettings: "'FILL' 1" }}
            aria-hidden="true"
          >
            task_alt
          </span>
          <span>
            {completedIds.length} / {SLICE_COUNT} நற்செயல்கள்
          </span>
        </div>
      </div>

      {/* Main Wheel + Mission Card Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center">
        {/* 10-Slice SVG Wheel */}
        <div className="lg:col-span-6 flex flex-col items-center gap-gutter-md">
          <div className="relative w-full max-w-[340px] min-[420px]:max-w-[380px] sm:max-w-[420px] aspect-square flex items-center justify-center">
            {/* Fixed Top Pointer Arrow */}
            <div
              aria-hidden="true"
              className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 pointer-events-none drop-shadow-[0_4px_6px_rgba(18,30,28,0.28)]"
            >
              <svg width="38" height="42" viewBox="0 0 40 44" fill="none">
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
                  <linearGradient id="deeds-rim-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FDE68A" />
                    <stop offset="50%" stopColor="#F59E0B" />
                    <stop offset="100%" stopColor="#B45309" />
                  </linearGradient>
                </defs>

                {/* Outer Rim */}
                <circle cx={cx} cy={cy} r={radius + 14} fill="#006A61" stroke="url(#deeds-rim-grad)" strokeWidth="5" />

                {/* 20 Rim Dots */}
                {Array.from({ length: 20 }, (_, idx) => {
                  const pt = polarToCartesian(cx, cy, radius + 7, idx * 18);
                  return (
                    <circle
                      key={idx}
                      cx={pt.x}
                      cy={pt.y}
                      r={idx % 2 === 0 ? 3.2 : 2}
                      fill={idx % 2 === 0 ? '#FDE68A' : '#B3FFF3'}
                    />
                  );
                })}

                {/* 10 Equal 36-degree Segments */}
                {goodDeeds.map((deed, idx) => {
                  const startDeg = idx * SLICE_ANGLE - SLICE_ANGLE / 2 - 90;
                  const endDeg = idx * SLICE_ANGLE + SLICE_ANGLE / 2 - 90;
                  const centerDeg = idx * SLICE_ANGLE - 90;
                  const isLeftHalf = idx >= 6;
                  const labelRotation = isLeftHalf ? centerDeg + 180 : centerDeg;
                  const radialX = isLeftHalf ? -108 : 108;
                  const [line1, line2] = splitTamilLabel(deed.title);
                  const outerBadgePt = polarToCartesian(cx, cy, radius - 22, centerDeg);

                  return (
                    <g key={deed.id}>
                      <path
                        d={createSlicePath(cx, cy, radius, startDeg, endDeg)}
                        fill={deed.color}
                        stroke="#FFFDF7"
                        strokeWidth="2.5"
                      />

                      {/* Outer Slice Number / Done Dot */}
                      <circle cx={outerBadgePt.x} cy={outerBadgePt.y} r="10" fill="#FFFDF7" fillOpacity="0.9" />
                      <text
                        x={outerBadgePt.x}
                        y={outerBadgePt.y + 3.5}
                        textAnchor="middle"
                        fill="#006A61"
                        style={{ fontFamily: '"Nunito", sans-serif', fontSize: '10px', fontWeight: 800 }}
                      >
                        {idx + 1}
                      </text>

                      {/* Radial Tamil Label */}
                      <g transform={`translate(${cx}, ${cy}) rotate(${labelRotation})`}>
                        <text
                          x={radialX}
                          y={line2 ? '-3' : '3'}
                          textAnchor="middle"
                          fill={deed.textColor}
                          style={{
                            fontFamily: '"Noto Sans Tamil", sans-serif',
                            fontSize: '10px',
                            fontWeight: 700,
                          }}
                        >
                          <tspan x={radialX} dy="0">
                            {line1}
                          </tspan>
                          {line2 && (
                            <tspan x={radialX} dy="13">
                              {line2}
                            </tspan>
                          )}
                        </text>
                      </g>
                    </g>
                  );
                })}

                {/* Center Golden Hub Ring */}
                <circle cx={cx} cy={cy} r="42" fill="#FFFDF7" stroke="#F59E0B" strokeWidth="5" />
                <circle cx={cx} cy={cy} r="33" fill="#006A61" />
              </svg>
            </div>

            {/* Tap-on-center Hub Button */}
            <button
              type="button"
              onClick={handleSpin}
              disabled={isSpinning}
              aria-label="சக்கரத்தைச் சுழற்று"
              className={`absolute z-10 w-16 h-16 rounded-full flex items-center justify-center font-tamil text-[12px] font-bold transition-transform duration-state-change focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-warm-gold/50 ${
                isSpinning
                  ? 'bg-primary text-secondary opacity-85 cursor-default'
                  : 'bg-secondary text-on-secondary shadow-[0_4px_0_#CA8100] hover:scale-105 active:scale-95 cursor-pointer'
              }`}
            >
              <span>சுழற்று</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleSpin}
            disabled={isSpinning}
            className={`inline-flex items-center justify-center gap-gutter-xs font-tamil text-[16px] sm:text-[18px] font-bold px-gutter-xl py-gutter-md rounded-full transition-all duration-state-change focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 ${
              isSpinning
                ? 'bg-surface-container-high text-on-surface-variant border border-outline-variant opacity-60 cursor-not-allowed'
                : 'bg-secondary text-on-secondary shadow-[0_6px_0_#CA8100,0_14px_28px_-4px_rgba(245,158,11,0.38)] hover:brightness-105 active:translate-y-1 active:shadow-[0_2px_0_#CA8100] cursor-pointer'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              autorenew
            </span>
            <span>சக்கரத்தைச் சுழற்று</span>
          </button>
        </div>

        {/* Mission Card (Right Column) */}
        <div className="lg:col-span-6 w-full">
          {landedDeed ? (
            <article className="w-full bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl p-gutter-lg sm:p-gutter-xl shadow-[0_12px_32px_-8px_rgba(13,148,136,0.16)] flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center border border-outline-variant/60 shadow-xs shrink-0"
                  style={{ backgroundColor: `${landedDeed.color}18` }}
                >
                  <DeedSvgIcon type={landedDeed.icon} className="w-10 h-10" />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="inline-flex self-start items-center px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container font-tamil text-[12px] font-bold">
                    இன்றைய நற்செயல்
                  </span>
                  <h3 className="font-tamil text-[22px] sm:text-[24px] font-bold text-on-surface">
                    {landedDeed.title}
                  </h3>
                </div>
              </div>

              <div className="rounded-xl bg-surface-container-low border border-outline-variant px-gutter-lg py-gutter-md">
                <p className="font-tamil text-[16px] sm:text-[18px] font-semibold text-on-surface leading-relaxed">
                  {landedDeed.mission}
                </p>
              </div>

              <div className="rounded-xl bg-secondary-container/75 border border-warm-gold/40 px-gutter-md py-gutter-sm flex items-start gap-2">
                <span
                  className="material-symbols-outlined text-[20px] text-[#B45309] shrink-0 mt-0.5"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  lightbulb
                </span>
                <p className="font-tamil text-[14px] sm:text-[15px] font-semibold text-on-secondary-container">
                  {landedDeed.rewardNote}
                </p>
              </div>

              {justCompletedCurrent && (
                <p role="status" aria-live="polite" className="font-tamil text-[15px] font-bold text-deep-emerald-teal">
                  மாஷா அல்லாஹ்! +1 நட்சத்திரம் உங்கள் கணக்கில் சேர்க்கப்பட்டது!
                </p>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm pt-1">
                <button
                  type="button"
                  disabled={justCompletedCurrent}
                  onClick={handleCompleteDeed}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 font-tamil text-[15px] font-bold px-gutter-lg py-gutter-md rounded-full transition-all duration-state-change ${
                    justCompletedCurrent
                      ? 'bg-[#0D9488] text-white opacity-90 cursor-default'
                      : 'bg-secondary text-on-secondary shadow-[0_5px_0_#CA8100] hover:brightness-105 active:translate-y-0.5 cursor-pointer'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {justCompletedCurrent ? 'check_circle' : 'star'}
                  </span>
                  <span>
                    {justCompletedCurrent ? 'நிறைவேற்றப்பட்டது ✓' : 'நான் செய்துவிட்டேன்! (+1 நட்சத்திரம்)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleSpin}
                  className="inline-flex items-center justify-center gap-1.5 bg-surface-container-high hover:bg-primary-container/50 text-on-surface-variant font-tamil text-[14px] font-bold px-gutter-lg py-gutter-md rounded-full border border-outline-variant transition-colors duration-state-change cursor-pointer"
                >
                  <span>வேறு நற்செயல் சுழற்று</span>
                </button>
              </div>
            </article>
          ) : (
            <article className="w-full bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl px-gutter-xl py-section shadow-[0_12px_32px_-8px_rgba(13,148,136,0.12)] flex flex-col items-center text-center gap-gutter-md">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-container text-primary">
                <span className="material-symbols-outlined text-[34px]" aria-hidden="true">
                  {isSpinning ? 'autorenew' : 'volunteer_activism'}
                </span>
              </div>

              <h3 className="font-tamil text-[22px] font-bold text-on-surface">
                {isSpinning ? 'நன்மை சக்கரம் சுழல்கிறது...' : 'இன்றைய நற்செயலைத் தேர்ந்தெடுக்கலாமா?'}
              </h3>

              <p className="font-tamil text-body-md text-on-surface-variant max-w-md">
                {isSpinning
                  ? 'இன்று நீங்கள் செய்யப்போகும் அழகிய நற்செயல் எது என்று பார்ப்போம்!'
                  : 'சக்கரத்தைச் சுழற்றி வரும் நற்செயலைச் செய்து, ஒவ்வொரு நல்ல செயலுக்கும் +1 நட்சத்திரம் வெல்லுங்கள்!'}
              </p>
            </article>
          )}
        </div>
      </div>

      {/* Daily Good Deeds Tracker */}
      <section
        aria-label="இன்றைய நற்செயல்கள்"
        className="w-full bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl p-gutter-lg sm:p-gutter-xl shadow-[0_12px_32px_-8px_rgba(13,148,136,0.12)] flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <h3 className="font-tamil text-[19px] sm:text-[21px] font-bold text-on-surface">
              இன்றைய நற்செயல்கள்
            </h3>
            <span className="inline-flex items-center px-gutter-md py-1 rounded-full bg-primary-container text-on-primary-container font-tamil text-[13px] font-bold tabular-nums">
              {completedIds.length} / {SLICE_COUNT} நற்செயல்கள்
            </span>
          </div>

          {completedIds.length > 0 && (
            <button
              type="button"
              onClick={handleResetToday}
              className="inline-flex items-center gap-1 px-gutter-md py-1.5 rounded-full bg-surface-container-high hover:bg-surface-container text-on-surface-variant font-tamil text-[12px] font-bold border border-outline-variant transition-colors duration-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                restart_alt
              </span>
              <span>இன்றைய பட்டியலை மீட்டமை</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-sm">
          {goodDeeds.map((deed) => {
            const isDone = completedIds.includes(deed.id);
            return (
              <div
                key={deed.id}
                className={`rounded-xl border px-gutter-sm py-gutter-sm flex items-center gap-2 transition-colors ${
                  isDone
                    ? 'bg-[#E6FAF6] border-[#0D9488] text-[#004D45]'
                    : 'bg-surface-container-low border-outline-variant/70 text-on-surface-variant'
                }`}
              >
                <DeedSvgIcon type={deed.icon} className="w-6 h-6 shrink-0" />
                <span className="font-tamil text-[12px] sm:text-[13px] font-bold leading-tight truncate">
                  {deed.title}
                </span>
                {isDone && (
                  <span className="ml-auto material-symbols-outlined text-[16px] text-[#0D9488] shrink-0" aria-hidden="true">
                    check_circle
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </section>
  );
}
