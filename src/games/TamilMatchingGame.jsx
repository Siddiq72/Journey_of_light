import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useAppState } from '../context/AppContext';
import { TAMIL_MATCHING_LEVELS } from '../data/tamilMatchingData';
import { useAudio } from '../hooks/useAudio';

function shuffleWithoutIdentity(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  // Ensure at least one item shifts so it feels visibly shuffled
  if (copy.length > 1 && copy.every((item, idx) => item.id === items[idx].id)) {
    [copy[0], copy[1]] = [copy[1], copy[0]];
  }
  return copy;
}

function MatchingPairIcon({ type }) {
  switch (type) {
    case 'book':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" aria-hidden="true">
          <path
            d="M4 9C9 6.5 14.5 7.5 18 10.5C21.5 7.5 27 6.5 32 9V27C27 24.5 21.5 25.5 18 28.5C14.5 25.5 9 24.5 4 27V9Z"
            fill="#0D9488"
            stroke="#006A61"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M7 11.5C10.5 10 14.5 10.8 17.2 13V25.5C14.5 23.5 10.5 22.8 7 24V11.5Z" fill="#FFFDF7" />
          <path d="M29 11.5C25.5 10 21.5 10.8 18.8 13V25.5C21.5 23.5 25.5 22.8 29 24V11.5Z" fill="#FEFCF6" />
          <circle cx="18" cy="7.5" r="2.2" fill="#F59E0B" />
        </svg>
      );
    case 'prayer':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" aria-hidden="true">
          <rect x="8" y="4" width="20" height="28" rx="3" fill="#0D9488" stroke="#006A61" strokeWidth="1.5" />
          <path
            d="M12 28V15C12 11.5 15 9 18 7.5C21 9 24 11.5 24 15V28H12Z"
            fill="#FFFDF7"
            stroke="#F59E0B"
            strokeWidth="1.4"
          />
          <line x1="11" y1="32" x2="11" y2="34.5" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="18" y1="32" x2="18" y2="34.5" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="25" y1="32" x2="25" y2="34.5" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'fasting':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" aria-hidden="true">
          <path
            d="M17 6C11 6 6.5 10.8 6.5 16.5C6.5 22.2 11 27 17 27C19.5 27 21.8 26.2 23.6 24.8C20.4 25.5 17 24.5 14.8 22.2C11.8 19.2 11.8 13.8 14.8 10.8C17 8.5 20.4 7.5 23.6 8.2C21.8 6.8 19.5 6 17 6Z"
            fill="#F59E0B"
            stroke="#B45309"
            strokeWidth="1.2"
          />
          <path d="M24 11L25.2 14L28.2 15.2L25.2 16.4L24 19.4L22.8 16.4L19.8 15.2L22.8 14Z" fill="#0D9488" />
          <ellipse cx="25" cy="26.5" rx="5.5" ry="3.2" fill="#92400E" />
          <ellipse cx="24" cy="25.8" rx="2.8" ry="1.4" fill="#D97706" />
        </svg>
      );
    case 'zakat':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" aria-hidden="true">
          <circle cx="15" cy="18" r="9.5" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />
          <circle cx="15" cy="18" r="6" fill="#FDE68A" />
          <circle cx="23.5" cy="22" r="7.5" fill="#0D9488" stroke="#006A61" strokeWidth="1.5" />
          <path
            d="M23.5 18.5C22.4 17.5 20.5 18 20.5 19.8C20.5 21.6 23.5 24.2 23.5 24.2C23.5 24.2 26.5 21.6 26.5 19.8C26.5 18 24.6 17.5 23.5 18.5Z"
            fill="#FFFDF7"
          />
        </svg>
      );
    case 'kaaba':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" aria-hidden="true">
          <polygon points="7,12 18,14.5 18,30 7,27.5" fill="#1E293B" />
          <polygon points="18,14.5 29,12 29,27.5 18,30" fill="#0F172A" />
          <polygon points="7,12 18,9.5 29,12 18,14.5" fill="#334155" />
          <polygon points="7,16.5 18,19 18,22 7,19.5" fill="#F59E0B" />
          <polygon points="18,19 29,16.5 29,19.5 18,22" fill="#D97706" />
          <rect x="12" y="21.5" width="3.5" height="6" rx="0.6" fill="#FDE68A" />
        </svg>
      );
    case 'ark':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" aria-hidden="true">
          <rect x="11" y="10" width="14" height="8" rx="1.5" fill="#F59E0B" stroke="#92400E" strokeWidth="1.3" />
          <polygon points="4,18 32,18 27,26 9,26" fill="#B45309" stroke="#78350F" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M3 28.5C6.5 26.5 9.5 30.5 13 28.5C16.5 26.5 19.5 30.5 23 28.5C26.5 26.5 29.5 30.5 33 28.5" fill="none" stroke="#0D9488" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'ramadan':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" aria-hidden="true">
          <path
            d="M15 6C9.5 6 5.5 10.5 5.5 16C5.5 21.5 9.5 26 15 26C17.4 26 19.5 25.2 21.2 23.8C18 24.5 14.8 23.4 12.8 21.2C10.1 18.2 10.1 13.5 12.8 10.5C14.8 8.3 18 7.2 21.2 7.9C19.5 6.5 17.4 6 15 6Z"
            fill="#0D9488"
          />
          <line x1="25" y1="4" x2="25" y2="10" stroke="#B45309" strokeWidth="1.5" />
          <polygon points="21,13 29,13 30,22 20,22" fill="#FDE68A" stroke="#D97706" strokeWidth="1.4" />
          <path d="M21 13C21 10.5 23 9.5 25 9C27 9.5 29 10.5 29 13Z" fill="#F59E0B" />
          <polygon points="20,22 30,22 27.5,25.5 22.5,25.5" fill="#0D9488" />
        </svg>
      );
    case 'staff':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" aria-hidden="true">
          <path
            d="M15 30L21 10C22 6.5 26 5.5 28 8C29.2 9.5 28.5 11.8 26.5 12"
            fill="none"
            stroke="#B45309"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path d="M10 11L11.2 14L14.2 15.2L11.2 16.4L10 19.4L8.8 16.4L5.8 15.2L8.8 14Z" fill="#F59E0B" />
        </svg>
      );
    case 'whale':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" aria-hidden="true">
          <path
            d="M7 20C7 13.5 12.5 10 19 10C24 10 27.5 13 28 18C29.8 17 31.8 15 33 13C32.8 16.2 31.5 18.8 29.2 20.5C31.2 21.8 32.5 23.5 33 25.5C30.2 24.8 28.2 23.5 26.8 22.2C24.8 24.2 21.8 25 18.2 25H11C8.5 25 7 22.8 7 20Z"
            fill="#0D9488"
            stroke="#006A61"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <circle cx="12.5" cy="18" r="1.4" fill="#FFFDF7" />
          <path d="M4 29C7.5 27.2 10.5 30.8 14 29C17.5 27.2 20.5 30.8 24 29C27.5 27.2 30.5 30.8 34 29" fill="none" stroke="#3B82F6" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    default:
      return null;
  }
}

export function MatchingGameThumbnail() {
  return (
    <svg
      viewBox="0 0 320 240"
      className="w-full h-full block bg-surface-container-low"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="match-thumb-glow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#B3FFF3" stopOpacity="0.65" />
          <stop offset="55%" stopColor="#FDE68A" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#FFFDF7" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="320" height="240" fill="#FFFDF7" />
      <circle cx="160" cy="120" r="108" fill="url(#match-thumb-glow)" />

      {/* Connecting Bezier Lines */}
      <path d="M 102 68 C 145 68, 175 172, 218 172" fill="none" stroke="#0D9488" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M 102 120 C 145 120, 175 68, 218 68" fill="none" stroke="#F59E0B" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M 102 172 C 145 172, 175 120, 218 120" fill="none" stroke="#0D9488" strokeWidth="4.5" strokeLinecap="round" />

      {/* Left Cards */}
      <rect x="34" y="48" width="68" height="40" rx="12" fill="#FFFFFF" stroke="#0D9488" strokeWidth="2.5" />
      <rect x="34" y="100" width="68" height="40" rx="12" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="2.5" />
      <rect x="34" y="152" width="68" height="40" rx="12" fill="#FFFFFF" stroke="#0D9488" strokeWidth="2.5" />

      {/* Right Cards */}
      <rect x="218" y="48" width="68" height="40" rx="12" fill="#FFEEDE" stroke="#F59E0B" strokeWidth="2.5" />
      <rect x="218" y="100" width="68" height="40" rx="12" fill="#B3FFF3" stroke="#0D9488" strokeWidth="2.5" />
      <rect x="218" y="152" width="68" height="40" rx="12" fill="#B3FFF3" stroke="#0D9488" strokeWidth="2.5" />

      {/* Connector Dots */}
      <circle cx="102" cy="68" r="6" fill="#0D9488" stroke="#FFFDF7" strokeWidth="2" />
      <circle cx="102" cy="120" r="6" fill="#F59E0B" stroke="#FFFDF7" strokeWidth="2" />
      <circle cx="102" cy="172" r="6" fill="#0D9488" stroke="#FFFDF7" strokeWidth="2" />
      <circle cx="218" cy="68" r="6" fill="#F59E0B" stroke="#FFFDF7" strokeWidth="2" />
      <circle cx="218" cy="120" r="6" fill="#0D9488" stroke="#FFFDF7" strokeWidth="2" />
      <circle cx="218" cy="172" r="6" fill="#0D9488" stroke="#FFFDF7" strokeWidth="2" />

      {/* Stars */}
      <path d="M 160 22 L 162.5 29 L 169.5 31.5 L 162.5 34 L 160 41 L 157.5 34 L 150.5 31.5 L 157.5 29 Z" fill="#F59E0B" />
    </svg>
  );
}

export default function TamilMatchingGame({ onRoundComplete, onResetModal }) {
  const { addStars } = useAppState();
  const { playSfx } = useAudio();

  const [activeLevelIndex, setActiveLevelIndex] = useState(0);
  const activeLevel = TAMIL_MATCHING_LEVELS[activeLevelIndex];

  const [shuffledRight, setShuffledRight] = useState(() =>
    shuffleWithoutIdentity(TAMIL_MATCHING_LEVELS[0].pairs)
  );
  const [selectedLeftId, setSelectedLeftId] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [wrongRightId, setWrongRightId] = useState(null);
  const [lines, setLines] = useState([]);
  const [dragLine, setDragLine] = useState(null);
  const [feedbackText, setFeedbackText] = useState('');

  const boardRef = useRef(null);
  const leftDotRefs = useRef({});
  const rightDotRefs = useRef({});
  const wrongTimerRef = useRef(null);
  const dragStateRef = useRef(null);

  const resetLevelState = useCallback(
    (levelIdx) => {
      if (wrongTimerRef.current) {
        clearTimeout(wrongTimerRef.current);
        wrongTimerRef.current = null;
      }
      onResetModal?.();
      const level = TAMIL_MATCHING_LEVELS[levelIdx];
      setActiveLevelIndex(levelIdx);
      setShuffledRight(shuffleWithoutIdentity(level.pairs));
      setSelectedLeftId(null);
      setMatchedIds([]);
      setWrongRightId(null);
      setLines([]);
      setDragLine(null);
      setFeedbackText('');
    },
    [onResetModal]
  );

  useEffect(() => {
    return () => {
      if (wrongTimerRef.current) {
        clearTimeout(wrongTimerRef.current);
      }
    };
  }, []);

  const computeLines = useCallback(() => {
    const boardEl = boardRef.current;
    if (!boardEl) return;
    const boardRect = boardEl.getBoundingClientRect();

    const nextLines = matchedIds
      .map((pairId) => {
        const leftDot = leftDotRefs.current[pairId];
        const rightDot = rightDotRefs.current[pairId];
        if (!leftDot || !rightDot) return null;

        const lRect = leftDot.getBoundingClientRect();
        const rRect = rightDot.getBoundingClientRect();

        return {
          id: pairId,
          x1: lRect.left + lRect.width / 2 - boardRect.left,
          y1: lRect.top + lRect.height / 2 - boardRect.top,
          x2: rRect.left + rRect.width / 2 - boardRect.left,
          y2: rRect.top + rRect.height / 2 - boardRect.top,
        };
      })
      .filter(Boolean);

    setLines(nextLines);
  }, [matchedIds]);

  useLayoutEffect(() => {
    const frameId = requestAnimationFrame(computeLines);
    return () => cancelAnimationFrame(frameId);
  }, [computeLines, shuffledRight, activeLevelIndex]);

  useEffect(() => {
    const handleRecalc = () => {
      requestAnimationFrame(computeLines);
    };

    let observer;
    if (typeof ResizeObserver !== 'undefined' && boardRef.current) {
      observer = new ResizeObserver(handleRecalc);
      observer.observe(boardRef.current);
    }

    window.addEventListener('resize', handleRecalc);
    window.addEventListener('scroll', handleRecalc, true);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', handleRecalc);
      window.removeEventListener('scroll', handleRecalc, true);
    };
  }, [computeLines]);

  const isLevelComplete = matchedIds.length === activeLevel.pairs.length;

  const attemptMatch = useCallback(
    (leftId, rightId) => {
      if (!leftId || !rightId) return;
      if (matchedIds.includes(leftId) || matchedIds.includes(rightId)) return;

      if (leftId === rightId) {
        const nextMatched = [...matchedIds, leftId];
        setMatchedIds(nextMatched);
        setSelectedLeftId(null);
        setWrongRightId(null);

        if (nextMatched.length === activeLevel.pairs.length) {
          addStars(5);
          playSfx('star');
          setFeedbackText('மிக நன்று! அனைத்து இணைகளையும் சரியாகப் பொருத்திவிட்டீர்கள்!');

          const hasNextLevel = activeLevelIndex < TAMIL_MATCHING_LEVELS.length - 1;
          onRoundComplete?.({
            earnedStars: 5,
            rewardTitle: 'மிக நன்று!',
            rewardSubtitle: 'அனைத்து இணைகளையும் சரியாகப் பொருத்திவிட்டீர்கள்!',
            playAgainLabel: 'மீண்டும் விளையாடு',
            secondaryActionLabel: hasNextLevel ? 'அடுத்த நிலை →' : undefined,
            onPlayAgain: () => resetLevelState(activeLevelIndex),
            onSecondaryAction: hasNextLevel
              ? () => resetLevelState(activeLevelIndex + 1)
              : undefined,
          });
        } else {
          playSfx('correct');
          setFeedbackText('சரியான இணை! அருமை!');
        }
      } else {
        playSfx('wrong');
        setWrongRightId(rightId);
        setSelectedLeftId(null);
        setFeedbackText('மீண்டும் முயற்சி செய்யுங்கள்!');
        if (wrongTimerRef.current) {
          clearTimeout(wrongTimerRef.current);
        }
        wrongTimerRef.current = setTimeout(() => {
          setWrongRightId(null);
        }, 650);
      }
    },
    [activeLevel.pairs.length, activeLevelIndex, addStars, matchedIds, onRoundComplete, playSfx, resetLevelState]
  );

  const handleLeftTap = (pairId) => {
    if (matchedIds.includes(pairId) || isLevelComplete) return;
    playSfx('tap');
    setWrongRightId(null);
    setSelectedLeftId((prev) => (prev === pairId ? null : pairId));
    setFeedbackText('');
  };

  const handleRightTap = (pairId) => {
    if (matchedIds.includes(pairId) || isLevelComplete) return;
    if (!selectedLeftId) {
      playSfx('tap');
      setFeedbackText('முதலில் இடதுபுறம் உள்ள ஒரு கட்டத்தைத் தொடவும்.');
      return;
    }
    attemptMatch(selectedLeftId, pairId);
  };

  // Pointer drag support (mouse drag + touch drag from left cards/dots to right cards)
  const handleLeftPointerDown = (pairId, event) => {
    if (matchedIds.includes(pairId) || isLevelComplete) return;
    if (event.button !== undefined && event.button !== 0 && event.pointerType === 'mouse') return;

    const boardEl = boardRef.current;
    const dotEl = leftDotRefs.current[pairId];
    if (!boardEl || !dotEl) return;

    const boardRect = boardEl.getBoundingClientRect();
    const dotRect = dotEl.getBoundingClientRect();
    const startX = dotRect.left + dotRect.width / 2 - boardRect.left;
    const startY = dotRect.top + dotRect.height / 2 - boardRect.top;

    dragStateRef.current = {
      leftId: pairId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startX,
      startY,
      moved: false,
    };
  };

  useEffect(() => {
    const handlePointerMove = (event) => {
      const drag = dragStateRef.current;
      if (!drag || !boardRef.current) return;

      const dist = Math.hypot(event.clientX - drag.startClientX, event.clientY - drag.startClientY);
      if (!drag.moved && dist < 8) return;

      if (!drag.moved) {
        drag.moved = true;
        setSelectedLeftId(drag.leftId);
      }

      const boardRect = boardRef.current.getBoundingClientRect();
      setDragLine({
        x1: drag.startX,
        y1: drag.startY,
        x2: event.clientX - boardRect.left,
        y2: event.clientY - boardRect.top,
      });
    };

    const handlePointerUp = (event) => {
      const drag = dragStateRef.current;
      if (!drag) return;
      dragStateRef.current = null;
      setDragLine(null);

      if (!drag.moved) return;

      const targetEl = document.elementFromPoint(event.clientX, event.clientY);
      const rightCard = targetEl?.closest?.('[data-right-pair-id]');
      const rightId = rightCard?.getAttribute('data-right-pair-id');
      if (rightId) {
        attemptMatch(drag.leftId, rightId);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [attemptMatch]);

  const pairedLabels = useMemo(() => {
    const map = {};
    activeLevel.pairs.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [activeLevel]);

  const hasNextLevel = activeLevelIndex < TAMIL_MATCHING_LEVELS.length - 1;

  return (
    <section lang="ta" className="w-full max-w-4xl flex flex-col gap-gutter-lg font-['Noto_Sans_Tamil']">
      {/* Level Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
        {TAMIL_MATCHING_LEVELS.map((level, idx) => {
          const isActive = idx === activeLevelIndex;
          return (
            <button
              key={level.id}
              type="button"
              onClick={() => {
                playSfx('tap');
                resetLevelState(idx);
              }}
              aria-pressed={isActive}
              className={`px-gutter-lg py-gutter-sm rounded-full font-tamil text-[14px] sm:text-[15px] font-bold transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 ${
                isActive
                  ? 'bg-primary text-on-primary shadow-[0_3px_0_#005049]'
                  : 'bg-surface-container text-on-surface-variant border border-outline-variant hover:border-deep-emerald-teal'
              }`}
            >
              {level.tabLabel}
            </button>
          );
        })}
      </div>

      {/* Instruction & Progress Banner */}
      <div className="w-full rounded-xl bg-primary text-on-primary px-gutter-lg sm:px-gutter-xl py-gutter-md shadow-[0_12px_32px_-8px_rgba(13,148,136,0.28)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-tamil text-[20px] sm:text-[24px] font-bold">
            {activeLevel.title}
          </h2>
          <p className="font-tamil text-[14px] sm:text-[16px] text-primary-container">
            இடதுபுறம் உள்ளவற்றை வலதுபுறம் உள்ள சரியான விடையுடன் தொட்டுப் பொருத்துக!
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 bg-secondary text-on-secondary px-gutter-md py-1.5 rounded-full font-tamil text-label-sm font-bold shadow-[0_3px_0_#CA8100] shrink-0 tabular-nums">
          <span
            className="material-symbols-outlined text-[16px]"
            style={{ fontVariationSettings: "'FILL' 1" }}
            aria-hidden="true"
          >
            star
          </span>
          <span>
            {matchedIds.length} / {activeLevel.pairs.length}
          </span>
        </span>
      </div>

      {/* Two-Column Matching Board + Dynamic SVG Connector Overlay */}
      <div
        ref={boardRef}
        className="relative w-full bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl p-3 min-[420px]:p-gutter-lg sm:p-gutter-xl shadow-[0_12px_32px_-8px_rgba(13,148,136,0.12)]"
      >
        {/* Responsive SVG Line Connector Overlay */}
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full overflow-visible z-20"
          aria-hidden="true"
        >
          {lines.map((line) => {
            const dx = Math.max(24, Math.abs(line.x2 - line.x1) * 0.55);
            const path = `M ${line.x1} ${line.y1} C ${line.x1 + dx} ${line.y1}, ${line.x2 - dx} ${line.y2}, ${line.x2} ${line.y2}`;
            return (
              <path
                key={line.id}
                d={path}
                fill="none"
                stroke="#0D9488"
                strokeWidth="4"
                strokeLinecap="round"
              />
            );
          })}

          {dragLine && (
            <path
              d={`M ${dragLine.x1} ${dragLine.y1} C ${dragLine.x1 + Math.max(24, Math.abs(dragLine.x2 - dragLine.x1) * 0.5)} ${dragLine.y1}, ${dragLine.x2 - Math.max(24, Math.abs(dragLine.x2 - dragLine.x1) * 0.5)} ${dragLine.y2}, ${dragLine.x2} ${dragLine.y2}`}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="4"
              strokeDasharray="6 5"
              strokeLinecap="round"
            />
          )}
        </svg>

        {/* Two Columns Side-by-Side (360px+ compatible) */}
        <div className="relative z-10 grid grid-cols-2 gap-6 min-[420px]:gap-10 sm:gap-16 items-stretch">
          {/* Left Column (In Order 1-5) */}
          <div className="flex flex-col justify-between gap-gutter-sm sm:gap-gutter-md">
            {activeLevel.pairs.map((pair) => {
              const isMatched = matchedIds.includes(pair.id);
              const isSelected = selectedLeftId === pair.id;

              return (
                <button
                  key={pair.id}
                  type="button"
                  disabled={isMatched}
                  onPointerDown={(e) => handleLeftPointerDown(pair.id, e)}
                  onClick={() => handleLeftTap(pair.id)}
                  aria-pressed={isSelected}
                  className={`relative w-full min-h-[64px] sm:min-h-[74px] text-left rounded-xl border px-2.5 py-2 sm:px-gutter-md sm:py-gutter-sm pr-4 sm:pr-gutter-lg transition-all duration-state-change flex items-center gap-2 sm:gap-gutter-sm touch-none select-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 ${
                    isMatched
                      ? 'bg-[#E6FAF6] border-[#0D9488] text-[#004D45] cursor-default'
                      : isSelected
                      ? 'bg-secondary-container border-[#F59E0B] border-b-4 border-b-[#CA8100] text-on-secondary-container shadow-[0_6px_16px_-4px_rgba(245,158,11,0.35)] cursor-pointer'
                      : 'bg-surface-container-low border-outline-variant border-b-4 hover:border-deep-emerald-teal text-on-surface cursor-pointer'
                  }`}
                >
                  <MatchingPairIcon type={pair.icon} />
                  <span className="font-tamil text-[12px] min-[420px]:text-[13px] sm:text-[16px] font-bold leading-snug break-words">
                    {pair.left}
                  </span>

                  {/* Right-edge Connector Dot */}
                  <span
                    ref={(el) => {
                      leftDotRefs.current[pair.id] = el;
                    }}
                    aria-hidden="true"
                    className={`absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-surface-container transition-colors ${
                      isMatched
                        ? 'bg-[#0D9488]'
                        : isSelected
                        ? 'bg-[#F59E0B] scale-125'
                        : 'bg-outline-variant'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right Column (Shuffled Answers) */}
          <div className="flex flex-col justify-between gap-gutter-sm sm:gap-gutter-md">
            {shuffledRight.map((pair) => {
              const isMatched = matchedIds.includes(pair.id);
              const isWrong = wrongRightId === pair.id;

              return (
                <button
                  key={pair.id}
                  type="button"
                  data-right-pair-id={pair.id}
                  disabled={isMatched}
                  onClick={() => handleRightTap(pair.id)}
                  className={`relative w-full min-h-[64px] sm:min-h-[74px] text-left rounded-xl border px-2.5 py-2 sm:px-gutter-md sm:py-gutter-sm pl-4 sm:pl-gutter-lg transition-all duration-state-change flex items-center justify-between gap-1.5 select-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 ${
                    isMatched
                      ? 'bg-[#E6FAF6] border-[#0D9488] text-[#004D45] cursor-default'
                      : isWrong
                      ? 'bg-[#FEE2E2] border-[#BA1A1A] border-b-4 text-[#BA1A1A] cursor-pointer'
                      : selectedLeftId
                      ? 'bg-surface-container-low border-outline-variant border-b-4 hover:border-[#F59E0B] hover:bg-secondary-container/40 text-on-surface cursor-pointer'
                      : 'bg-surface-container-low border-outline-variant border-b-4 hover:border-deep-emerald-teal text-on-surface cursor-pointer'
                  }`}
                >
                  {/* Left-edge Connector Dot */}
                  <span
                    ref={(el) => {
                      rightDotRefs.current[pair.id] = el;
                    }}
                    aria-hidden="true"
                    className={`absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-surface-container transition-colors ${
                      isMatched
                        ? 'bg-[#0D9488]'
                        : isWrong
                        ? 'bg-[#BA1A1A]'
                        : 'bg-outline-variant'
                    }`}
                  />

                  <span className="font-tamil text-[12px] min-[420px]:text-[13px] sm:text-[15px] font-semibold leading-snug break-words">
                    {pairedLabels[pair.id].right}
                  </span>

                  {isMatched && (
                    <span className="material-symbols-outlined text-[18px] text-[#0D9488] shrink-0" aria-hidden="true">
                      check_circle
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Feedback / Celebration Banner */}
      {isLevelComplete ? (
        <div className="w-full rounded-xl bg-secondary-container border-2 border-warm-gold border-b-4 border-b-[#CA8100] px-gutter-lg sm:px-gutter-xl py-gutter-lg shadow-[0_12px_32px_-8px_rgba(245,158,11,0.24)] flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md text-center sm:text-left">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-secondary text-on-secondary shadow-[0_4px_0_#CA8100] shrink-0">
              <span
                className="material-symbols-outlined text-[26px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                star
              </span>
            </span>
            <div className="flex flex-col gap-0.5">
              <p className="font-tamil text-[17px] sm:text-[19px] font-bold text-on-secondary-container">
                மிக நன்று! அனைத்து இணைகளையும் சரியாகப் பொருத்திவிட்டீர்கள்!
              </p>
              <p className="font-tamil text-[14px] text-on-secondary-container/80">
                +5 நட்சத்திரங்கள் உங்கள் கணக்கில் சேர்க்கப்பட்டன!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => {
                playSfx('tap');
                resetLevelState(activeLevelIndex);
              }}
              className="px-gutter-lg py-gutter-sm rounded-full bg-surface-container text-on-surface-variant font-tamil text-[14px] font-bold border border-outline-variant hover:bg-primary-container/40 cursor-pointer"
            >
              மீண்டும் விளையாடு
            </button>

            {hasNextLevel && (
              <button
                type="button"
                onClick={() => {
                  playSfx('tap');
                  resetLevelState(activeLevelIndex + 1);
                }}
                className="px-gutter-lg py-gutter-sm rounded-full bg-secondary text-on-secondary font-tamil text-[14px] font-bold shadow-[0_4px_0_#CA8100] hover:brightness-105 cursor-pointer"
              >
                அடுத்த நிலை →
              </button>
            )}
          </div>
        </div>
      ) : (
        <p
          role="status"
          aria-live="polite"
          className={`text-center font-tamil text-[15px] font-bold min-h-[24px] ${
            wrongRightId ? 'text-[#BA1A1A]' : 'text-primary'
          }`}
        >
          {feedbackText}
        </p>
      )}
    </section>
  );
}
