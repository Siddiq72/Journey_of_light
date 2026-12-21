import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppState } from '../context/AppContext';
import {
  generateWordSearchGrid,
  WORD_SCRAMBLE_ITEMS,
  WORD_SEARCH_WORDS,
} from '../data/tamilWordGamesData';
import { useAudio } from '../hooks/useAudio';

function cellKey(r, c) {
  return `${r}-${c}`;
}

function getLineCells(start, end) {
  if (!start || !end) return [];
  if (start.r === end.r) {
    const minC = Math.min(start.c, end.c);
    const maxC = Math.max(start.c, end.c);
    const list = [];
    for (let c = minC; c <= maxC; c += 1) {
      list.push({ r: start.r, c });
    }
    return list;
  }
  if (start.c === end.c) {
    const minR = Math.min(start.r, end.r);
    const maxR = Math.max(start.r, end.r);
    const list = [];
    for (let r = minR; r <= maxR; r += 1) {
      list.push({ r, c: start.c });
    }
    return list;
  }
  return [];
}

function scrambleTokens(tokens) {
  const tiles = tokens.map((token, idx) => ({ tileId: idx, token }));
  if (tiles.length <= 1) return tiles;

  for (let attempt = 0; attempt < 15; attempt += 1) {
    const copy = [...tiles];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    const sameOrder = copy.every((tile, idx) => tile.token === tokens[idx]);
    if (!sameOrder) return copy;
  }

  // Fallback swap if random attempts matched
  const fallback = [...tiles];
  [fallback[0], fallback[fallback.length - 1]] = [fallback[fallback.length - 1], fallback[0]];
  return fallback;
}

export function TamilWordGamesThumbnail() {
  return (
    <svg
      viewBox="0 0 320 240"
      className="w-full h-full block bg-surface-container-low"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="320" height="240" fill="#FFFDF7" />
      <circle cx="160" cy="120" r="100" fill="#E6FAF6" />

      {/* Tamil Letter Tiles */}
      <g transform="translate(46, 70)">
        <rect x="0" y="0" width="54" height="54" rx="12" fill="#FFFFFF" stroke="#0D9488" strokeWidth="3" />
        <text
          x="27"
          y="36"
          textAnchor="middle"
          fill="#006A61"
          style={{ fontFamily: '"Noto Sans Tamil", sans-serif', fontSize: '24px', fontWeight: 700 }}
        >
          க
        </text>
      </g>
      <g transform="translate(110, 56)">
        <rect x="0" y="0" width="54" height="54" rx="12" fill="#FFEEDE" stroke="#F59E0B" strokeWidth="3" />
        <text
          x="27"
          y="36"
          textAnchor="middle"
          fill="#92400E"
          style={{ fontFamily: '"Noto Sans Tamil", sans-serif', fontSize: '24px', fontWeight: 700 }}
        >
          ஃ
        </text>
      </g>
      <g transform="translate(174, 70)">
        <rect x="0" y="0" width="54" height="54" rx="12" fill="#0D9488" stroke="#006A61" strokeWidth="3" />
        <text
          x="27"
          y="36"
          textAnchor="middle"
          fill="#FFFFFF"
          style={{ fontFamily: '"Noto Sans Tamil", sans-serif', fontSize: '24px', fontWeight: 700 }}
        >
          பா
        </text>
      </g>

      {/* Magnifying Glass */}
      <g transform="translate(226, 148)">
        <circle cx="0" cy="0" r="28" fill="#FFFDF7" fillOpacity="0.88" stroke="#F59E0B" strokeWidth="5" />
        <line x1="20" y1="20" x2="42" y2="42" stroke="#006A61" strokeWidth="7" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export default function TamilWordGames({ onRoundComplete, onResetModal }) {
  const { addStars } = useAppState();
  const { playSfx } = useAudio();

  const [activeTab, setActiveTab] = useState('search'); // 'search' | 'scramble'

  // ==================== TAB 1: WORD SEARCH STATE ====================
  const [puzzle, setPuzzle] = useState(() => generateWordSearchGrid(WORD_SEARCH_WORDS, 8, 8));
  const [foundWordIds, setFoundWordIds] = useState([]);
  const [foundCellKeys, setFoundCellKeys] = useState([]);
  const [anchorCell, setAnchorCell] = useState(null);
  const [dragPreviewCells, setDragPreviewCells] = useState([]);
  const [hintCellKey, setHintCellKey] = useState(null);
  const [searchFeedback, setSearchFeedback] = useState(
    'ஒரு வார்த்தையின் முதல் எழுத்தையும் கடைசி எழுத்தையும் தொட்டு வார்த்தையைக் கண்டுபிடியுங்கள்!'
  );
  const [searchComplete, setSearchComplete] = useState(false);

  const dragStartRef = useRef(null);
  const dragMovedRef = useRef(false);
  const searchHintTimerRef = useRef(null);

  // ==================== TAB 2: WORD SCRAMBLE STATE ====================
  const [scrambleIndex, setScrambleIndex] = useState(0);
  const currentScrambleItem = WORD_SCRAMBLE_ITEMS[scrambleIndex];
  const [trayTiles, setTrayTiles] = useState(() => scrambleTokens(WORD_SCRAMBLE_ITEMS[0].tokens));
  const [slots, setSlots] = useState(() => Array(WORD_SCRAMBLE_ITEMS[0].tokens.length).fill(null));
  const [lockedSlotIndices, setLockedSlotIndices] = useState([]);
  const [scrambleStatus, setScrambleStatus] = useState('playing'); // 'playing' | 'correct' | 'wrong' | 'complete'
  const [scrambleFeedback, setScrambleFeedback] = useState(
    'சரியான தமிழ் சொல்லை உருவாக்க எழுத்துக்களை வரிசையாகத் தொடவும்!'
  );

  const scrambleAdvanceTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (searchHintTimerRef.current) clearTimeout(searchHintTimerRef.current);
      if (scrambleAdvanceTimerRef.current) clearTimeout(scrambleAdvanceTimerRef.current);
    };
  }, []);

  // -------------------- TAB 1 HANDLERS --------------------
  const resetWordSearch = useCallback(() => {
    if (searchHintTimerRef.current) clearTimeout(searchHintTimerRef.current);
    onResetModal?.();
    playSfx('tap');
    setPuzzle(generateWordSearchGrid(WORD_SEARCH_WORDS, 8, 8));
    setFoundWordIds([]);
    setFoundCellKeys([]);
    setAnchorCell(null);
    setDragPreviewCells([]);
    setHintCellKey(null);
    setSearchComplete(false);
    setSearchFeedback(
      'ஒரு வார்த்தையின் முதல் எழுத்தையும் கடைசி எழுத்தையும் தொட்டு வார்த்தையைக் கண்டுபிடியுங்கள்!'
    );
  }, [onResetModal, playSfx]);

  const checkWordSelection = useCallback(
    (cells) => {
      if (!cells.length || searchComplete) return false;
      const selectedTokenStr = cells.map(({ r, c }) => puzzle.grid[r][c]).join('');

      const matchedWord = WORD_SEARCH_WORDS.find(
        (entry) =>
          !foundWordIds.includes(entry.id) &&
          entry.tokens.join('') === selectedTokenStr
      );

      if (!matchedWord) {
        if (cells.length > 1) {
          playSfx('wrong');
          setSearchFeedback('அது பட்டியலில் உள்ள வார்த்தை அல்ல — மீண்டும் முயற்சிக்கவும்!');
        }
        return false;
      }

      const nextFoundIds = [...foundWordIds, matchedWord.id];
      const nextCellKeys = Array.from(
        new Set([...foundCellKeys, ...cells.map(({ r, c }) => cellKey(r, c))])
      );

      setFoundWordIds(nextFoundIds);
      setFoundCellKeys(nextCellKeys);
      setHintCellKey(null);

      if (nextFoundIds.length === WORD_SEARCH_WORDS.length) {
        setSearchComplete(true);
        addStars(5);
        playSfx('star');
        setSearchFeedback(
          `அருமை! "${matchedWord.word}" (${matchedWord.meaning}) உட்பட அனைத்து 10 வார்த்தைகளையும் கண்டுபிடித்து +5 நட்சத்திரங்கள் வென்றீர்கள்!`
        );
        onRoundComplete?.({
          earnedStars: 5,
          rewardTitle: 'மாஷா அல்லாஹ்!',
          rewardSubtitle: 'வார்த்தை தேடலில் அனைத்து 10 சொற்களையும் கண்டுபிடித்து +5 நட்சத்திரங்கள் பெற்றுள்ளீர்கள்!',
          playAgainLabel: 'மீண்டும் விளையாடு',
          onPlayAgain: resetWordSearch,
        });
      } else {
        playSfx('correct');
        setSearchFeedback(`சிறப்பு! "${matchedWord.word}" — ${matchedWord.meaning}`);
      }
      return true;
    },
    [
      addStars,
      foundCellKeys,
      foundWordIds,
      onRoundComplete,
      playSfx,
      puzzle.grid,
      resetWordSearch,
      searchComplete,
    ]
  );

  const handleCellClick = (r, c) => {
    if (searchComplete) return;
    if (dragMovedRef.current) {
      dragMovedRef.current = false;
      return;
    }

    if (!anchorCell) {
      playSfx('tap');
      setAnchorCell({ r, c });
      return;
    }

    if (anchorCell.r === r && anchorCell.c === c) {
      playSfx('tap');
      setAnchorCell(null);
      return;
    }

    const line = getLineCells(anchorCell, { r, c });
    if (line.length === 0) {
      // Switch anchor cleanly if not in same row or column
      playSfx('tap');
      setAnchorCell({ r, c });
      return;
    }

    checkWordSelection(line);
    setAnchorCell(null);
  };

  const handleCellPointerDown = (r, c, e) => {
    if (searchComplete) return;
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    dragStartRef.current = { r, c };
    dragMovedRef.current = false;
  };

  useEffect(() => {
    const handlePointerMove = (e) => {
      const start = dragStartRef.current;
      if (!start) return;

      const el = document.elementFromPoint(e.clientX, e.clientY);
      const cellEl = el?.closest?.('[data-ws-row][data-ws-col]');
      if (!cellEl) return;

      const r = Number(cellEl.getAttribute('data-ws-row'));
      const c = Number(cellEl.getAttribute('data-ws-col'));
      if (r === start.r && c === start.c) return;

      const line = getLineCells(start, { r, c });
      if (line.length > 1) {
        dragMovedRef.current = true;
        setAnchorCell(null);
        setDragPreviewCells(line);
      }
    };

    const handlePointerUp = () => {
      if (!dragStartRef.current) return;
      dragStartRef.current = null;
      if (dragMovedRef.current && dragPreviewCells.length > 1) {
        checkWordSelection(dragPreviewCells);
      }
      setDragPreviewCells([]);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [checkWordSelection, dragPreviewCells]);

  const handleSearchHint = () => {
    if (searchComplete) return;
    const unfoundPlacement = puzzle.placements.find((p) => !foundWordIds.includes(p.id));
    if (!unfoundPlacement) return;
    playSfx('tap');
    const firstCell = unfoundPlacement.cells[0];
    setHintCellKey(cellKey(firstCell.r, firstCell.c));
    setSearchFeedback(`உதவி: "${unfoundPlacement.word}" வார்த்தையின் முதல் எழுத்து ஒளிர்கிறது!`);
    if (searchHintTimerRef.current) clearTimeout(searchHintTimerRef.current);
    searchHintTimerRef.current = setTimeout(() => {
      setHintCellKey(null);
    }, 2000);
  };

  // -------------------- TAB 2 HANDLERS --------------------
  const loadScrambleItem = useCallback((idx) => {
    const item = WORD_SCRAMBLE_ITEMS[idx];
    setScrambleIndex(idx);
    setTrayTiles(scrambleTokens(item.tokens));
    setSlots(Array(item.tokens.length).fill(null));
    setLockedSlotIndices([]);
    setScrambleStatus('playing');
    setScrambleFeedback('சரியான தமிழ் சொல்லை உருவாக்க எழுத்துக்களை வரிசையாகத் தொடவும்!');
  }, []);

  const resetScrambleGame = useCallback(() => {
    if (scrambleAdvanceTimerRef.current) clearTimeout(scrambleAdvanceTimerRef.current);
    onResetModal?.();
    playSfx('tap');
    loadScrambleItem(0);
  }, [loadScrambleItem, onResetModal, playSfx]);

  const evaluateCompletedSlots = useCallback(
    (nextSlots) => {
      if (nextSlots.some((s) => s === null)) return;
      const formed = nextSlots.map((s) => s.token).join('');
      const target = currentScrambleItem.tokens.join('');

      if (formed === target) {
        setScrambleStatus('correct');
        const isFinal = scrambleIndex === WORD_SCRAMBLE_ITEMS.length - 1;
        if (isFinal) {
          addStars(5);
          playSfx('star');
          setScrambleFeedback(`மாஷா அல்லாஹ்! "${currentScrambleItem.answer}" — அனைத்து 8 சொற்களையும் முடித்து +5 நட்சத்திரங்கள் வென்றீர்கள்!`);
          scrambleAdvanceTimerRef.current = setTimeout(() => {
            setScrambleStatus('complete');
            onRoundComplete?.({
              earnedStars: 5,
              rewardTitle: 'மாஷா அல்லாஹ்!',
              rewardSubtitle: 'எழுத்துக்களை வரிசைப்படுத்தும் விளையாட்டில் +5 நட்சத்திரங்கள் பெற்றுள்ளீர்கள்!',
              playAgainLabel: 'மீண்டும் விளையாடு',
              onPlayAgain: resetScrambleGame,
            });
          }, 850);
        } else {
          playSfx('correct');
          setScrambleFeedback(`அருமை! "${currentScrambleItem.answer}" — சரியான விடை!`);
          scrambleAdvanceTimerRef.current = setTimeout(() => {
            loadScrambleItem(scrambleIndex + 1);
          }, 900);
        }
      } else {
        playSfx('wrong');
        setScrambleStatus('wrong');
        setScrambleFeedback('தவறான வரிசை — எழுத்துக்களைத் தொட்டு மாற்றிப் பாருங்கள்!');
      }
    },
    [
      addStars,
      currentScrambleItem,
      loadScrambleItem,
      onRoundComplete,
      playSfx,
      resetScrambleGame,
      scrambleIndex,
    ]
  );

  const usedTileIds = useMemo(
    () => new Set(slots.filter(Boolean).map((s) => s.tileId)),
    [slots]
  );

  const handleTapTrayTile = (tile) => {
    if (scrambleStatus === 'correct' || scrambleStatus === 'complete') return;
    if (usedTileIds.has(tile.tileId)) return;

    const firstEmptyIdx = slots.findIndex((s) => s === null);
    if (firstEmptyIdx === -1) return;

    playSfx('tap');
    const nextSlots = [...slots];
    nextSlots[firstEmptyIdx] = tile;
    setSlots(nextSlots);
    setScrambleStatus('playing');
    evaluateCompletedSlots(nextSlots);
  };

  const handleTapFilledSlot = (slotIdx) => {
    if (scrambleStatus === 'correct' || scrambleStatus === 'complete') return;
    if (!slots[slotIdx] || lockedSlotIndices.includes(slotIdx)) return;

    playSfx('tap');
    const nextSlots = [...slots];
    nextSlots[slotIdx] = null;
    setSlots(nextSlots);
    setScrambleStatus('playing');
    setScrambleFeedback('சரியான எழுத்துக்களை வரிசையாகத் தேர்ந்தெடுங்கள்.');
  };

  const handleClearSlots = () => {
    if (scrambleStatus === 'correct' || scrambleStatus === 'complete') return;
    playSfx('tap');
    const nextSlots = slots.map((slot, idx) =>
      lockedSlotIndices.includes(idx) ? slot : null
    );
    setSlots(nextSlots);
    setScrambleStatus('playing');
    setScrambleFeedback('கட்டங்கள் சுத்தம் செய்யப்பட்டன — மீண்டும் முயற்சியுங்கள்!');
  };

  const handleScrambleHint = () => {
    if (scrambleStatus === 'correct' || scrambleStatus === 'complete') return;

    // Find first slot that doesn't yet have the right token
    const targetIdx = currentScrambleItem.tokens.findIndex(
      (expectedToken, idx) => slots[idx]?.token !== expectedToken
    );
    if (targetIdx === -1) return;

    const expectedToken = currentScrambleItem.tokens[targetIdx];
    const nextSlots = [...slots];

    // If a wrong tile sits in targetIdx, clear it back to tray
    if (nextSlots[targetIdx] && nextSlots[targetIdx].token !== expectedToken) {
      nextSlots[targetIdx] = null;
    }

    const currentlyUsed = new Set(nextSlots.filter(Boolean).map((s) => s.tileId));
    let matchingTile = trayTiles.find(
      (t) => t.token === expectedToken && !currentlyUsed.has(t.tileId)
    );

    // If all matching tokens are sitting in later unlocked slots, pull one from there
    if (!matchingTile) {
      const donorIdx = nextSlots.findIndex(
        (s, idx) =>
          idx !== targetIdx &&
          s?.token === expectedToken &&
          !lockedSlotIndices.includes(idx)
      );
      if (donorIdx !== -1) {
        matchingTile = nextSlots[donorIdx];
        nextSlots[donorIdx] = null;
      }
    }

    if (!matchingTile) return;

    playSfx('tap');
    nextSlots[targetIdx] = matchingTile;
    setSlots(nextSlots);
    setLockedSlotIndices((prev) => (prev.includes(targetIdx) ? prev : [...prev, targetIdx]));
    setScrambleStatus('playing');
    setScrambleFeedback(`உதவி: '${expectedToken}' எழுத்து சரியான இடத்தில் வைக்கப்பட்டது!`);
    evaluateCompletedSlots(nextSlots);
  };

  const previewKeySet = useMemo(
    () => new Set(dragPreviewCells.map(({ r, c }) => cellKey(r, c))),
    [dragPreviewCells]
  );

  return (
    <section lang="ta" className="w-full max-w-5xl flex flex-col gap-gutter-lg font-['Noto_Sans_Tamil']">
      {/* Header Banner */}
      <div className="w-full rounded-xl bg-primary text-on-primary px-gutter-lg sm:px-gutter-xl py-gutter-md shadow-[0_12px_32px_-8px_rgba(13,148,136,0.28)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-tamil text-[20px] sm:text-[24px] font-bold leading-snug">
            தமிழ் வார்த்தை விளையாட்டுகள்
          </h2>
          <p className="font-tamil text-[13px] sm:text-[14px] text-primary-container">
            {activeTab === 'search'
              ? 'கட்டத்தில் மறைந்துள்ள 10 இஸ்லாமிய தமிழ் சொற்களைக் கண்டுபிடியுங்கள்!'
              : 'கலைந்துள்ள தமிழ் எழுத்துக்களைச் சரியான வரிசையில் அடுக்கிச் சொல் உருவாக்குங்கள்!'}
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 bg-secondary text-on-secondary px-gutter-md py-1.5 rounded-full font-tamil text-label-sm font-bold shadow-[0_3px_0_#CA8100] shrink-0 tabular-nums">
          <span
            className="material-symbols-outlined text-[16px]"
            style={{ fontVariationSettings: "'FILL' 1" }}
            aria-hidden="true"
          >
            {activeTab === 'search' ? 'search' : 'sort_by_alpha'}
          </span>
          <span>
            {activeTab === 'search'
              ? `${foundWordIds.length} / ${WORD_SEARCH_WORDS.length} சொற்கள்`
              : `கேள்வி ${scrambleIndex + 1} / ${WORD_SCRAMBLE_ITEMS.length}`}
          </span>
        </span>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
        <button
          type="button"
          onClick={() => {
            playSfx('tap');
            setActiveTab('search');
          }}
          aria-pressed={activeTab === 'search'}
          className={`px-gutter-lg py-gutter-sm rounded-full font-tamil text-[14px] sm:text-[15px] font-bold transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 ${
            activeTab === 'search'
              ? 'bg-primary text-on-primary shadow-[0_3px_0_#005049]'
              : 'bg-surface-container text-on-surface-variant border border-outline-variant hover:border-deep-emerald-teal'
          }`}
        >
          வார்த்தை தேடல்
        </button>

        <button
          type="button"
          onClick={() => {
            playSfx('tap');
            setActiveTab('scramble');
          }}
          aria-pressed={activeTab === 'scramble'}
          className={`px-gutter-lg py-gutter-sm rounded-full font-tamil text-[14px] sm:text-[15px] font-bold transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 ${
            activeTab === 'scramble'
              ? 'bg-primary text-on-primary shadow-[0_3px_0_#005049]'
              : 'bg-surface-container text-on-surface-variant border border-outline-variant hover:border-deep-emerald-teal'
          }`}
        >
          எழுத்துக்களை வரிசைப்படுத்து
        </button>
      </div>

      {/* ==================== TAB 1: WORD SEARCH ==================== */}
      {activeTab === 'search' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* 8x8 Word Search Grid */}
          <div className="lg:col-span-7 w-full bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl p-gutter-sm sm:p-gutter-lg shadow-[0_12px_32px_-8px_rgba(13,148,136,0.12)] flex flex-col items-center gap-gutter-md">
            <div className="w-full max-w-[460px] mx-auto aspect-square select-none touch-none">
              <div className="w-full h-full grid grid-cols-8 grid-rows-8 gap-1 sm:gap-1.5">
                {puzzle.grid.map((rowTokens, r) =>
                  rowTokens.map((token, c) => {
                    const key = cellKey(r, c);
                    const isFound = foundCellKeys.includes(key);
                    const isAnchor = anchorCell?.r === r && anchorCell?.c === c;
                    const isPreview = previewKeySet.has(key);
                    const isHint = hintCellKey === key;

                    let cellClasses =
                      'bg-surface-container-low border-outline-variant text-on-surface hover:border-deep-emerald-teal';
                    if (isAnchor || isPreview) {
                      cellClasses =
                        'bg-secondary text-on-secondary border-[#CA8100] shadow-sm scale-[1.03]';
                    } else if (isFound) {
                      cellClasses = 'bg-emerald-100 border-emerald-500 text-emerald-900';
                    }
                    if (isHint) {
                      cellClasses = `${cellClasses} ring-4 ring-[#F59E0B]/60 animate-pulse`;
                    }

                    return (
                      <button
                        key={key}
                        type="button"
                        data-ws-row={r}
                        data-ws-col={c}
                        onPointerDown={(e) => handleCellPointerDown(r, c, e)}
                        onClick={() => handleCellClick(r, c)}
                        className={`min-h-[38px] sm:min-h-[46px] rounded-lg border-2 font-tamil text-[14px] sm:text-[18px] font-bold flex items-center justify-center transition-all duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-emerald-teal ${cellClasses}`}
                      >
                        {token}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Feedback & Hint/Reset Row */}
            <p
              role="status"
              aria-live="polite"
              className="text-center font-tamil text-[14px] sm:text-[15px] font-bold text-primary min-h-[24px]"
            >
              {searchFeedback}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
              {!searchComplete && (
                <button
                  type="button"
                  onClick={handleSearchHint}
                  className="inline-flex items-center gap-1 px-gutter-lg py-gutter-sm rounded-full bg-surface-container-high hover:bg-primary-container/50 text-primary font-tamil text-[14px] font-bold border border-outline-variant cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    lightbulb
                  </span>
                  <span>உதவி</span>
                </button>
              )}

              <button
                type="button"
                onClick={resetWordSearch}
                className="inline-flex items-center gap-1 px-gutter-lg py-gutter-sm rounded-full bg-secondary text-on-secondary font-tamil text-[14px] font-bold shadow-[0_4px_0_#CA8100] hover:brightness-105 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  replay
                </span>
                <span>மீண்டும் விளையாடு</span>
              </button>
            </div>
          </div>

          {/* 10-Word Checklist */}
          <div className="lg:col-span-5 w-full bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl p-gutter-lg shadow-[0_12px_32px_-8px_rgba(13,148,136,0.12)] flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h3 className="font-tamil text-[18px] font-bold text-on-surface">
                கண்டுபிடிக்க வேண்டிய சொற்கள்
              </h3>
              <span className="px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container font-tamil text-[12px] font-bold tabular-nums">
                {foundWordIds.length} / {WORD_SEARCH_WORDS.length}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm">
              {WORD_SEARCH_WORDS.map((entry) => {
                const isDone = foundWordIds.includes(entry.id);
                return (
                  <div
                    key={entry.id}
                    className={`rounded-xl border px-gutter-sm py-gutter-sm flex flex-col gap-0.5 transition-colors ${
                      isDone
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                        : 'bg-surface-container-low border-outline-variant text-on-surface'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`font-tamil text-[14px] sm:text-[15px] font-bold ${
                          isDone ? 'line-through opacity-80' : ''
                        }`}
                      >
                        {entry.word}
                      </span>
                      {isDone && (
                        <span className="material-symbols-outlined text-[16px] text-emerald-600 shrink-0" aria-hidden="true">
                          check_circle
                        </span>
                      )}
                    </div>
                    <span className="font-tamil text-[11px] text-on-surface-variant leading-snug">
                      {entry.meaning}
                    </span>
                  </div>
                );
              })}
            </div>

            {searchComplete && (
              <div className="rounded-xl bg-secondary-container border-2 border-warm-gold p-gutter-md text-center flex flex-col items-center gap-1">
                <p className="font-tamil text-[16px] font-bold text-on-secondary-container">
                  மாஷா அல்லாஹ்! +5 நட்சத்திரங்கள் பெற்றுள்ளீர்கள்!
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 2: WORD SCRAMBLE ==================== */}
      {activeTab === 'scramble' && (
        <div className="w-full max-w-2xl mx-auto bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl p-gutter-lg sm:p-gutter-xl shadow-[0_12px_32px_-8px_rgba(13,148,136,0.12)] flex flex-col items-center gap-gutter-lg">
          {scrambleStatus === 'complete' ? (
            <div className="py-gutter-lg flex flex-col items-center text-center gap-gutter-md">
              <div className="w-20 h-20 rounded-full bg-secondary text-on-secondary shadow-[0_5px_0_#CA8100] flex items-center justify-center">
                <span
                  className="material-symbols-outlined text-[42px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  emoji_events
                </span>
              </div>
              <h3 className="font-tamil text-[24px] sm:text-[26px] font-bold text-on-surface">
                மாஷா அல்லாஹ்!
              </h3>
              <p className="font-tamil text-[17px] font-semibold text-primary">
                அனைத்து 8 தமிழ் சொற்களையும் சரியாக வரிசைப்படுத்தி +5 நட்சத்திரங்கள் பெற்றுள்ளீர்கள்!
              </p>
              <button
                type="button"
                onClick={resetScrambleGame}
                className="inline-flex items-center gap-1.5 bg-secondary text-on-secondary font-tamil text-[16px] font-bold px-gutter-xl py-gutter-md rounded-full shadow-[0_5px_0_#CA8100] hover:brightness-105 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  replay
                </span>
                <span>மீண்டும் விளையாடு</span>
              </button>
            </div>
          ) : (
            <>
              {/* Progress + Clue Card */}
              <div className="w-full flex flex-col items-center gap-gutter-sm text-center">
                <span className="inline-flex items-center px-gutter-md py-1 rounded-full bg-primary text-on-primary font-tamil text-[13px] font-bold tabular-nums">
                  கேள்வி {scrambleIndex + 1} / {WORD_SCRAMBLE_ITEMS.length}
                </span>

                <div className="w-full rounded-xl bg-secondary-container/80 border border-warm-gold/50 px-gutter-lg py-gutter-md">
                  <span className="font-tamil text-[12px] font-bold text-on-secondary-container/80 block">
                    குறிப்பு (Clue)
                  </span>
                  <p className="font-tamil text-[19px] sm:text-[22px] font-bold text-on-secondary-container pt-0.5">
                    {currentScrambleItem.clue}
                  </p>
                </div>
              </div>

              {/* Answer Slots */}
              <div
                className={`w-full flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5 ${
                  scrambleStatus === 'wrong' ? 'animate-shake' : ''
                }`}
              >
                {slots.map((slotTile, idx) => {
                  const isLocked = lockedSlotIndices.includes(idx);
                  let slotClasses =
                    'bg-surface-container-low border-dashed border-outline text-outline';
                  if (slotTile) {
                    if (scrambleStatus === 'correct') {
                      slotClasses = 'bg-[#0D9488] border-[#006A61] text-white';
                    } else if (scrambleStatus === 'wrong') {
                      slotClasses = 'bg-[#FEE2E2] border-[#BA1A1A] text-[#BA1A1A]';
                    } else if (isLocked) {
                      slotClasses = 'bg-emerald-50 border-emerald-500 text-emerald-900 cursor-default';
                    } else {
                      slotClasses =
                        'bg-primary-container border-[#0D9488] text-on-primary-container hover:brightness-95 cursor-pointer';
                    }
                  }

                  return (
                    <button
                      key={`slot-${idx}`}
                      type="button"
                      disabled={!slotTile || isLocked || scrambleStatus === 'correct'}
                      onClick={() => handleTapFilledSlot(idx)}
                      aria-label={slotTile ? `நீக்கு ${slotTile.token}` : `காலி இடம் ${idx + 1}`}
                      className={`min-w-[44px] sm:min-w-[54px] h-[50px] sm:h-[58px] px-2 rounded-xl border-2 font-tamil text-[18px] sm:text-[22px] font-bold flex items-center justify-center transition-all ${slotClasses}`}
                    >
                      {slotTile ? slotTile.token : ''}
                    </button>
                  );
                })}
              </div>

              {/* Shuffled Letter Tray */}
              <div className="w-full pt-gutter-sm border-t border-outline-variant/60 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
                {trayTiles.map((tile) => {
                  const isUsed = usedTileIds.has(tile.tileId);
                  return (
                    <button
                      key={tile.tileId}
                      type="button"
                      disabled={isUsed || scrambleStatus === 'correct'}
                      onClick={() => handleTapTrayTile(tile)}
                      className={`min-w-[48px] sm:min-w-[56px] h-[52px] sm:h-[58px] px-2.5 rounded-xl border-2 border-b-4 font-tamil text-[18px] sm:text-[22px] font-bold flex items-center justify-center transition-all ${
                        isUsed
                          ? 'bg-surface-container-high border-outline-variant text-transparent opacity-30 cursor-default'
                          : 'bg-white border-[#0D9488] text-on-surface hover:bg-primary-container/25 active:translate-y-0.5 cursor-pointer'
                      }`}
                    >
                      {tile.token}
                    </button>
                  );
                })}
              </div>

              {/* Feedback */}
              <p
                role="status"
                aria-live="polite"
                className={`text-center font-tamil text-[14px] sm:text-[15px] font-bold min-h-[24px] ${
                  scrambleStatus === 'wrong' ? 'text-[#BA1A1A]' : 'text-primary'
                }`}
              >
                {scrambleFeedback}
              </p>

              {/* Controls: Clear & Hint */}
              <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
                <button
                  type="button"
                  disabled={scrambleStatus === 'correct'}
                  onClick={handleClearSlots}
                  className="inline-flex items-center gap-1 px-gutter-lg py-gutter-sm rounded-full bg-surface-container-high hover:bg-surface-container text-on-surface-variant font-tamil text-[14px] font-bold border border-outline-variant cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    backspace
                  </span>
                  <span>அழி</span>
                </button>

                <button
                  type="button"
                  disabled={scrambleStatus === 'correct'}
                  onClick={handleScrambleHint}
                  className="inline-flex items-center gap-1 px-gutter-lg py-gutter-sm rounded-full bg-secondary text-on-secondary font-tamil text-[14px] font-bold shadow-[0_4px_0_#CA8100] hover:brightness-105 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    lightbulb
                  </span>
                  <span>உதவி</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
