import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppState } from '../context/AppContext';
import {
  getShuffledBoard,
  GRID_SIZE,
  MOSQUE_FALLBACK_IMAGE,
  PUZZLE_IMAGE,
} from '../data/mosqueJigsawData';
import { useAudio } from '../hooks/useAudio';

export function MosqueJigsawThumbnail() {
  return (
    <svg
      viewBox="0 0 320 240"
      className="w-full h-full block bg-surface-container-low"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="320" height="240" fill="#FFFDF7" />
      <circle cx="160" cy="120" r="98" fill="#E6FAF6" />

      {/* 3x3 Puzzle Tile Grid */}
      <g transform="translate(88, 48)">
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => {
            const fill = (r + c) % 2 === 0 ? '#0D9488' : '#F59E0B';
            return (
              <rect
                key={`${r}-${c}`}
                x={c * 48 + (c === 2 && r === 2 ? 6 : 0)}
                y={r * 48 + (c === 2 && r === 2 ? 6 : 0)}
                width="44"
                height="44"
                rx="8"
                fill={fill}
                stroke="#FFFDF7"
                strokeWidth="2.5"
              />
            );
          })
        )}
        {/* Mini Mosque Dome Silhouette */}
        <path d="M 46 84 C 46 58, 58 46, 72 38 C 86 46, 98 58, 98 84 Z" fill="#FFFDF7" fillOpacity="0.9" />
        <rect x="44" y="84" width="56" height="40" rx="4" fill="#FFFDF7" fillOpacity="0.85" />
      </g>
    </svg>
  );
}

export default function MosqueJigsawGame({ onRoundComplete, onResetModal }) {
  const { addStars } = useAppState();
  const { playSfx } = useAudio();

  const totalTiles = GRID_SIZE * GRID_SIZE;
  const [board, setBoard] = useState(() => getShuffledBoard(totalTiles));
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [moves, setMoves] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [isSolved, setIsSolved] = useState(false);
  const [activeImage, setActiveImage] = useState(PUZZLE_IMAGE);

  const draggedSlotRef = useRef(null);
  const starsAwardedRef = useRef(false);

  // Gracefully fall back to inline Mosque SVG scene if PUZZLE_IMAGE fails to load
  useEffect(() => {
    let active = true;
    const probe = new Image();
    probe.onload = () => {
      if (active) setActiveImage(PUZZLE_IMAGE);
    };
    probe.onerror = () => {
      if (active) setActiveImage(MOSQUE_FALLBACK_IMAGE);
    };
    probe.src = PUZZLE_IMAGE;

    return () => {
      active = false;
    };
  }, []);

  const handleRestart = useCallback(() => {
    starsAwardedRef.current = false;
    onResetModal?.();
    playSfx('tap');
    setBoard(getShuffledBoard(totalTiles));
    setSelectedSlot(null);
    setMoves(0);
    setShowPreview(false);
    setIsSolved(false);
  }, [onResetModal, playSfx, totalTiles]);

  const swapSlots = useCallback(
    (slotA, slotB) => {
      if (isSolved || slotA === null || slotB === null || slotA === slotB) return;

      const nextBoard = [...board];
      [nextBoard[slotA], nextBoard[slotB]] = [nextBoard[slotB], nextBoard[slotA]];

      const nextMoves = moves + 1;
      setBoard(nextBoard);
      setMoves(nextMoves);
      setSelectedSlot(null);

      const solvedNow = nextBoard.every((val, idx) => val === idx);
      if (solvedNow) {
        setIsSolved(true);
        setShowPreview(false);
        if (!starsAwardedRef.current) {
          starsAwardedRef.current = true;
          addStars(5);
        }
        playSfx('star');
        onRoundComplete?.({
          earnedStars: 5,
          rewardTitle: 'மாஷா அல்லாஹ்!',
          rewardSubtitle: `அழகிய பள்ளிவாசல் புதிரை ${nextMoves} நகர்வுகளில் முடித்து +5 நட்சத்திரங்கள் பெற்றுள்ளீர்கள்!`,
          playAgainLabel: 'மீண்டும் விளையாடு',
          onPlayAgain: handleRestart,
        });
      } else {
        const landedCorrectly = nextBoard[slotA] === slotA || nextBoard[slotB] === slotB;
        playSfx(landedCorrectly ? 'correct' : 'tap');
      }
    },
    [addStars, board, handleRestart, isSolved, moves, onRoundComplete, playSfx]
  );

  const handleTileClick = (slotIdx) => {
    if (isSolved) return;
    if (selectedSlot === null) {
      playSfx('tap');
      setSelectedSlot(slotIdx);
      return;
    }
    if (selectedSlot === slotIdx) {
      playSfx('tap');
      setSelectedSlot(null);
      return;
    }
    swapSlots(selectedSlot, slotIdx);
  };

  const correctCount = board.filter((val, idx) => val === idx).length;

  return (
    <section lang="ta" className="w-full max-w-3xl flex flex-col gap-gutter-lg font-['Noto_Sans_Tamil']">
      {/* Top Bar: Title + Moves Counter + Peek Preview */}
      <div className="w-full rounded-xl bg-primary text-on-primary px-gutter-lg sm:px-gutter-xl py-gutter-md shadow-[0_12px_32px_-8px_rgba(13,148,136,0.28)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-tamil text-[20px] sm:text-[24px] font-bold leading-snug">
            பள்ளிவாசல் புதிர்
          </h2>
          <p className="font-tamil text-[13px] sm:text-[14px] text-primary-container">
            இரண்டு துண்டுகளைத் தொட்டு இடமாற்றி அழகிய பள்ளிவாசல் படத்தை உருவாக்குங்கள்!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-xs shrink-0">
          <span className="inline-flex items-center gap-1 bg-secondary text-on-secondary px-gutter-md py-1.5 rounded-full font-tamil text-label-sm font-bold shadow-[0_3px_0_#CA8100] tabular-nums">
            நகர்வுகள்: {moves}
          </span>

          <button
            type="button"
            onClick={() => {
              playSfx('tap');
              setShowPreview((prev) => !prev);
            }}
            aria-pressed={showPreview}
            className={`inline-flex items-center gap-1 px-gutter-md py-1.5 rounded-full font-tamil text-[13px] font-bold transition-colors cursor-pointer ${
              showPreview
                ? 'bg-[#FEF3C7] text-[#92400E]'
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              {showPreview ? 'visibility_off' : 'visibility'}
            </span>
            <span>படம் பார்</span>
          </button>
        </div>
      </div>

      {/* Main Crisp Puzzle Card */}
      <article className="w-full bg-white/95 border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl p-gutter-md sm:p-gutter-xl shadow-[0_14px_36px_-10px_rgba(13,148,136,0.18)] flex flex-col items-center gap-gutter-md">
        {/* Progress Status */}
        <div className="w-full max-w-[420px] flex items-center justify-between text-[13px] font-tamil font-bold text-on-surface-variant">
          <span>
            சரியான இடத்தில்: {correctCount} / {totalTiles}
          </span>
          {!isSolved && (
            <span className="text-primary">
              {selectedSlot !== null ? 'இப்போது இரண்டாவது துண்டைத் தொடவும்' : 'ஒரு துண்டைத் தொடவும்'}
            </span>
          )}
        </div>

        {/* 3x3 Responsive Puzzle Board or Peek Preview */}
        <div className="relative w-full max-w-[420px] mx-auto aspect-square rounded-xl overflow-hidden border-2 border-[#0D9488]/40 bg-[#FFFDF7] shadow-inner">
          {showPreview ? (
            <div className="relative w-full h-full">
              <img
                src={activeImage}
                alt="முழுமையான பள்ளிவாசல் படம்"
                className="w-full h-full object-cover block"
              />
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 px-gutter-md py-1 rounded-full bg-black/65 text-white font-tamil text-[12px] font-bold">
                மாதிரிப் படம் — மீண்டும் தொடர &ldquo;படம் பார்&rdquo; அழுத்தவும்
              </span>
            </div>
          ) : (
            <div
              className={`w-full h-full grid grid-cols-3 grid-rows-3 transition-all duration-500 ${
                isSolved ? 'gap-0 p-0' : 'gap-1.5 p-1.5'
              }`}
            >
              {board.map((pieceId, slotIdx) => {
                const pieceRow = Math.floor(pieceId / GRID_SIZE);
                const pieceCol = pieceId % GRID_SIZE;
                const posX = (pieceCol / (GRID_SIZE - 1)) * 100;
                const posY = (pieceRow / (GRID_SIZE - 1)) * 100;

                const isSelected = selectedSlot === slotIdx;
                const isHome = pieceId === slotIdx;

                return (
                  <button
                    key={`slot-${slotIdx}`}
                    type="button"
                    draggable={!isSolved}
                    onDragStart={() => {
                      draggedSlotRef.current = slotIdx;
                    }}
                    onDragOver={(e) => {
                      if (!isSolved) e.preventDefault();
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (draggedSlotRef.current !== null) {
                        swapSlots(draggedSlotRef.current, slotIdx);
                        draggedSlotRef.current = null;
                      }
                    }}
                    onClick={() => handleTileClick(slotIdx)}
                    aria-label={`புதிர் துண்டு ${slotIdx + 1}`}
                    className={`relative w-full h-full transition-transform duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/40 ${
                      isSolved
                        ? 'rounded-none border-0 cursor-default'
                        : isSelected
                        ? 'rounded-lg ring-4 ring-[#F59E0B] border-2 border-[#0D9488] scale-[0.96] z-10 cursor-pointer'
                        : isHome
                        ? 'rounded-lg border-2 border-[#0D9488]/65 cursor-pointer hover:brightness-105'
                        : 'rounded-lg border border-outline-variant cursor-pointer hover:brightness-105'
                    }`}
                    style={{
                      backgroundImage: `url("${activeImage}")`,
                      backgroundSize: `${GRID_SIZE * 100}% ${GRID_SIZE * 100}%`,
                      backgroundPosition: `${posX}% ${posY}%`,
                      backgroundRepeat: 'no-repeat',
                    }}
                  >
                    {!isSolved && (
                      <span
                        className={`absolute top-1 left-1 w-5 h-5 rounded-full text-[10px] font-label font-extrabold flex items-center justify-center shadow-xs ${
                          isHome
                            ? 'bg-[#0D9488] text-white'
                            : 'bg-white/85 text-on-surface'
                        }`}
                      >
                        {pieceId + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Completion Message & Controls */}
        {isSolved && (
          <div className="w-full max-w-[420px] rounded-xl bg-secondary-container border-2 border-warm-gold px-gutter-md py-gutter-sm text-center">
            <p className="font-tamil text-[16px] font-bold text-on-secondary-container">
              மாஷா அல்லாஹ்! {moves} நகர்வுகளில் பள்ளிவாசல் புதிரை முடித்து +5 நட்சத்திரங்கள் வென்றீர்கள்!
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex items-center justify-center gap-1.5 bg-secondary text-on-secondary font-tamil text-[15px] font-bold px-gutter-xl py-gutter-sm rounded-full shadow-[0_4px_0_#CA8100] hover:brightness-105 active:translate-y-0.5 transition-transform cursor-pointer"
        >
          <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
            replay
          </span>
          <span>மீண்டும் விளையாடு</span>
        </button>
      </article>
    </section>
  );
}
