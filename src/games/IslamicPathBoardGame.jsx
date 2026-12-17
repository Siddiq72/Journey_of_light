import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useAppState } from '../context/AppContext';
import {
  BOARDS,
  DEED_CARDS,
  QUIZ_MAX_CONSECUTIVE,
  QUIZ_STEPS_PER_CORRECT,
} from '../data/islamicPathBoardData';
import { TAMIL_QUIZ_QUESTIONS } from '../data/tamilQuizData';
import { useAudio } from '../hooks/useAudio';

const OPTION_LETTERS = ['அ', 'ஆ', 'இ', 'ஈ'];

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildBoardCells() {
  const cells = [];
  for (let visualRow = 0; visualRow < 10; visualRow += 1) {
    const bottomRow = 9 - visualRow;
    for (let visualCol = 0; visualCol < 10; visualCol += 1) {
      const offsetInRow = bottomRow % 2 === 0 ? visualCol : 9 - visualCol;
      const num = bottomRow * 10 + offsetInRow + 1;
      cells.push({ num, visualRow, visualCol });
    }
  }
  return cells;
}

function buildSnakeCurvePath(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const amp = Math.min(24, Math.max(12, len * 0.16));

  const c1x = x1 + dx * 0.33 + nx * amp;
  const c1y = y1 + dy * 0.33 + ny * amp;
  const c2x = x1 + dx * 0.66 - nx * amp;
  const c2y = y1 + dy * 0.66 - ny * amp;

  return `M ${x1} ${y1} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${x2} ${y2}`;
}

export function PathBoardThumbnail() {
  return (
    <svg
      viewBox="0 0 320 240"
      className="w-full h-full block bg-surface-container-low"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="320" height="240" fill="#FFFDF7" />
      <rect x="34" y="20" width="252" height="200" rx="18" fill="#FEFCF6" stroke="#0D9488" strokeWidth="3" />

      {/* Mini Grid Tiles */}
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3, 4].map((c) => {
          const isTint = (r + c) % 2 === 0;
          return (
            <rect
              key={`${r}-${c}`}
              x={46 + c * 46}
              y={32 + r * 44}
              width="42"
              height="40"
              rx="6"
              fill={isTint ? '#E6FAF6' : '#FFEEDE'}
              stroke="#D8E5E2"
              strokeWidth="1.2"
            />
          );
        })
      )}

      {/* Golden Ladder */}
      <g stroke="#0D9488" strokeWidth="4" strokeLinecap="round">
        <line x1="82" y1="186" x2="128" y2="62" />
        <line x1="98" y1="192" x2="144" y2="68" />
        <line x1="86" y1="168" x2="104" y2="174" stroke="#F59E0B" strokeWidth="3" />
        <line x1="96" y1="140" x2="114" y2="146" stroke="#F59E0B" strokeWidth="3" />
        <line x1="106" y1="112" x2="124" y2="118" stroke="#F59E0B" strokeWidth="3" />
        <line x1="116" y1="84" x2="134" y2="90" stroke="#F59E0B" strokeWidth="3" />
      </g>

      {/* Soft Coral Snake */}
      <path
        d="M 244 60 C 272 95, 198 130, 232 184"
        fill="none"
        stroke="#FB7185"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle cx="244" cy="60" r="6" fill="#E11D48" />

      {/* Player Token & Star */}
      <circle cx="164" cy="144" r="11" fill="#F59E0B" stroke="#FFFDF7" strokeWidth="2.5" />
      <path d="M 67 42 L 69.2 48 L 75.2 50.2 L 69.2 52.4 L 67 58.4 L 64.8 52.4 L 58.8 50.2 L 64.8 48 Z" fill="#F59E0B" />
    </svg>
  );
}

export default function IslamicPathBoardGame({ onRoundComplete, onResetModal }) {
  const { addStars } = useAppState();
  const { playSfx } = useAudio();

  const boardCells = useMemo(() => buildBoardCells(), []);

  const [activeBoardId, setActiveBoardId] = useState(BOARDS[0].id);
  const activeBoard = useMemo(
    () => BOARDS.find((board) => board.id === activeBoardId) || BOARDS[0],
    [activeBoardId]
  );
  const activeLadders = activeBoard.ladders;
  const activeSnakes = activeBoard.snakes;
  const activeQuizTiles = activeBoard.quizTiles;

  const [playerCount, setPlayerCount] = useState(1);
  const [positions, setPositions] = useState([1, 1]);
  const [currentPlayer, setCurrentPlayer] = useState(0); // 0 or 1
  const [phase, setPhase] = useState('choosing');
  // 'choosing' | 'deedCard' | 'quizRun' | 'moving' | 'boardEvent' | 'bonusQuiz' | 'victory'

  const [activeDeedCard, setActiveDeedCard] = useState(null);
  const [quizRunIndex, setQuizRunIndex] = useState(1);
  const [bankedSteps, setBankedSteps] = useState(0);
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [quizStatus, setQuizStatus] = useState('answering'); // 'answering' | 'correct' | 'wrong'
  const [boardEvent, setBoardEvent] = useState(null); // { type: 'ladder' | 'snake', from, to, label }
  const [winnerIndex, setWinnerIndex] = useState(null);
  const [inspectedTile, setInspectedTile] = useState(null);
  const [statusLog, setStatusLog] = useState('பிஸ்மில்லாஹ்! நற்செயல் அட்டை அல்லது கேள்வி முறையைத் தேர்ந்தெடுக்கவும்.');
  const [overlayGeometry, setOverlayGeometry] = useState({ ladders: [], snakes: [] });

  const boardRef = useRef(null);
  const tileRefs = useRef({});
  const seenQuestionIdsRef = useRef([]);
  const lastDeedIdRef = useRef(null);
  const moveTimerRef = useRef(null);

  const clearMoveTimer = useCallback(() => {
    if (moveTimerRef.current) {
      clearTimeout(moveTimerRef.current);
      moveTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearMoveTimer();
  }, [clearMoveTimer]);

  const measureOverlay = useCallback(() => {
    const boardEl = boardRef.current;
    if (!boardEl) return;
    const boardRect = boardEl.getBoundingClientRect();

    const getCenter = (tileNum) => {
      const el = tileRefs.current[tileNum];
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        x: r.left + r.width / 2 - boardRect.left,
        y: r.top + r.height / 2 - boardRect.top,
      };
    };

    const ladders = Object.entries(activeLadders)
      .map(([fromStr, info]) => {
        const from = Number(fromStr);
        const start = getCenter(from);
        const end = getCenter(info.to);
        if (!start || !end) return null;
        return { from, to: info.to, label: info.label, start, end };
      })
      .filter(Boolean);

    const snakes = Object.entries(activeSnakes)
      .map(([fromStr, info]) => {
        const from = Number(fromStr);
        const start = getCenter(from);
        const end = getCenter(info.to);
        if (!start || !end) return null;
        return { from, to: info.to, label: info.label, start, end };
      })
      .filter(Boolean);

    setOverlayGeometry({ ladders, snakes });
  }, [activeLadders, activeSnakes]);

  useLayoutEffect(() => {
    const frameId = requestAnimationFrame(measureOverlay);
    return () => cancelAnimationFrame(frameId);
  }, [measureOverlay, playerCount, activeBoardId]);

  useEffect(() => {
    const handleResize = () => requestAnimationFrame(measureOverlay);
    let observer;
    if (typeof ResizeObserver !== 'undefined' && boardRef.current) {
      observer = new ResizeObserver(handleResize);
      observer.observe(boardRef.current);
    }
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleResize, true);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleResize, true);
    };
  }, [measureOverlay]);

  const pullUnplayedQuestion = useCallback(() => {
    let available = TAMIL_QUIZ_QUESTIONS.filter(
      (q) => !seenQuestionIdsRef.current.includes(q.id)
    );
    if (available.length === 0) {
      seenQuestionIdsRef.current = [];
      available = TAMIL_QUIZ_QUESTIONS;
    }
    const picked = available[Math.floor(Math.random() * available.length)];
    seenQuestionIdsRef.current = [...seenQuestionIdsRef.current, picked.id];
    return {
      ...picked,
      shuffledOptions: shuffleArray(picked.options),
    };
  }, []);

  const resetGame = useCallback(
    (nextPlayerCount = playerCount, nextBoardId = activeBoardId) => {
      clearMoveTimer();
      onResetModal?.();
      playSfx('tap');
      setActiveBoardId(nextBoardId);
      setPlayerCount(nextPlayerCount);
      setPositions([1, 1]);
      setCurrentPlayer(0);
      setPhase('choosing');
      setActiveDeedCard(null);
      setQuizRunIndex(1);
      setBankedSteps(0);
      setCurrentQuiz(null);
      setSelectedOption(null);
      setQuizStatus('answering');
      setBoardEvent(null);
      setWinnerIndex(null);
      setInspectedTile(null);
      setStatusLog('பிஸ்மில்லாஹ்! நற்செயல் அட்டை அல்லது கேள்வி முறையைத் தேர்ந்தெடுக்கவும்.');
    },
    [activeBoardId, clearMoveTimer, onResetModal, playSfx, playerCount]
  );

  const finishTurn = useCallback(
    (nextLog) => {
      if (nextLog) setStatusLog(nextLog);
      setActiveDeedCard(null);
      setCurrentQuiz(null);
      setSelectedOption(null);
      setQuizStatus('answering');
      setBoardEvent(null);
      setCurrentPlayer((prev) => (playerCount === 2 ? (prev === 0 ? 1 : 0) : 0));
      setPhase('choosing');
    },
    [playerCount]
  );

  const triggerVictory = useCallback(
    (winningPlayerIdx) => {
      setWinnerIndex(winningPlayerIdx);
      setPhase('victory');
      addStars(5);
      playSfx('star');
      setStatusLog(`${activeBoard.finishLabel}!`);

      const winnerLabel =
        playerCount === 2 ? `வீரர் ${winningPlayerIdx + 1}` : 'நீங்கள்';
      onRoundComplete?.({
        earnedStars: 5,
        rewardTitle: 'அல்ஹம்துலில்லாஹ்!',
        rewardSubtitle: `${winnerLabel} 100-வது கட்டத்தை அடைந்து +5 நட்சத்திரங்கள் வென்றுள்ளீர்கள்!`,
        playAgainLabel: 'மீண்டும் விளையாடு',
        onPlayAgain: () => resetGame(playerCount, activeBoardId),
      });
    },
    [activeBoard.finishLabel, activeBoardId, addStars, onRoundComplete, playSfx, playerCount, resetGame]
  );

  const evaluateLanding = useCallback(
    (playerIdx, landedTile) => {
      if (landedTile >= 100) {
        triggerVictory(playerIdx);
        return;
      }

      if (activeLadders[landedTile]) {
        const ladder = activeLadders[landedTile];
        playSfx('star');
        setBoardEvent({
          type: 'ladder',
          from: landedTile,
          to: ladder.to,
          label: ladder.label,
        });
        setPhase('boardEvent');
        setStatusLog(`ஏணி! "${ladder.label}" (${landedTile} → ${ladder.to})`);
        return;
      }

      if (activeSnakes[landedTile]) {
        const snake = activeSnakes[landedTile];
        playSfx('wrong');
        setBoardEvent({
          type: 'snake',
          from: landedTile,
          to: snake.to,
          label: snake.label,
        });
        setPhase('boardEvent');
        setStatusLog(`நினைவூட்டல்: "${snake.label}" (${landedTile} → ${snake.to})`);
        return;
      }

      if (activeQuizTiles.includes(landedTile)) {
        playSfx('tap');
        setCurrentQuiz(pullUnplayedQuestion());
        setSelectedOption(null);
        setQuizStatus('answering');
        setPhase('bonusQuiz');
        setStatusLog(`தங்க நட்சத்திரக் கட்டம் (${landedTile})! போனஸ் கேள்விக்குப் பதிலளியுங்கள்.`);
        return;
      }

      const nextName =
        playerCount === 2 ? `வீரர் ${playerIdx === 0 ? 2 : 1} முறை!` : 'அடுத்த சுற்றுக்குத் தயார்!';
      finishTurn(`கட்டம் ${landedTile}-ல் நின்றீர்கள். ${nextName}`);
    },
    [activeLadders, activeQuizTiles, activeSnakes, finishTurn, playSfx, playerCount, pullUnplayedQuestion, triggerVictory]
  );

  const animateTokenSteps = useCallback(
    (playerIdx, startPos, stepsToMove) => {
      clearMoveTimer();
      if (stepsToMove <= 0) {
        const nextName =
          playerCount === 2 ? `வீரர் ${playerIdx === 0 ? 2 : 1} முறை!` : 'மீண்டும் முயற்சிக்கவும்!';
        finishTurn(`படிகள் இல்லை (0). ${nextName}`);
        return;
      }

      setPhase('moving');
      const targetPos = Math.min(100, startPos + stepsToMove);
      let current = startPos;

      const hop = () => {
        if (current < targetPos) {
          current += 1;
          const snapshot = current;
          setPositions((prev) => {
            const copy = [...prev];
            copy[playerIdx] = snapshot;
            return copy;
          });
          playSfx('tick');
          moveTimerRef.current = setTimeout(hop, 170);
        } else {
          moveTimerRef.current = setTimeout(() => {
            evaluateLanding(playerIdx, targetPos);
          }, 220);
        }
      };

      moveTimerRef.current = setTimeout(hop, 120);
    },
    [clearMoveTimer, evaluateLanding, finishTurn, playSfx, playerCount]
  );

  // Action 1: Pick a Good Deed / Dhikr Mission Card
  const handleChooseDeedCard = () => {
    if (phase !== 'choosing') return;
    playSfx('tap');
    const pool = DEED_CARDS.filter((c) => c.id !== lastDeedIdRef.current);
    const chosen = pool[Math.floor(Math.random() * pool.length)] || DEED_CARDS[0];
    lastDeedIdRef.current = chosen.id;
    setActiveDeedCard(chosen);
    setPhase('deedCard');
  };

  const handleCompleteDeedCard = () => {
    if (!activeDeedCard || phase !== 'deedCard') return;
    playSfx('correct');
    const steps = activeDeedCard.steps;
    setActiveDeedCard(null);
    animateTokenSteps(currentPlayer, positions[currentPlayer], steps);
  };

  // Action 2: Start Consecutive Quiz Run (up to 4)
  const handleStartQuizRun = () => {
    if (phase !== 'choosing') return;
    playSfx('tap');
    setQuizRunIndex(1);
    setBankedSteps(0);
    setCurrentQuiz(pullUnplayedQuestion());
    setSelectedOption(null);
    setQuizStatus('answering');
    setPhase('quizRun');
  };

  const handleAnswerQuizRun = (option) => {
    if (!currentQuiz || quizStatus !== 'answering') return;
    setSelectedOption(option);

    if (option === currentQuiz.correctAnswer) {
      playSfx('correct');
      setBankedSteps((prev) => prev + QUIZ_STEPS_PER_CORRECT);
      setQuizStatus('correct');
    } else {
      playSfx('wrong');
      setQuizStatus('wrong');
    }
  };

  const handleContinueQuizRun = () => {
    if (quizStatus !== 'correct' || quizRunIndex >= QUIZ_MAX_CONSECUTIVE) return;
    playSfx('tap');
    setQuizRunIndex((prev) => prev + 1);
    setCurrentQuiz(pullUnplayedQuestion());
    setSelectedOption(null);
    setQuizStatus('answering');
  };

  const handleMoveWithBankedSteps = () => {
    playSfx('tap');
    const steps = bankedSteps;
    setCurrentQuiz(null);
    animateTokenSteps(currentPlayer, positions[currentPlayer], steps);
  };

  // Board Event resolution (Ladder climb / Snake slide)
  const handleResolveBoardEvent = () => {
    if (!boardEvent || phase !== 'boardEvent') return;
    playSfx(boardEvent.type === 'ladder' ? 'correct' : 'tap');
    const destination = boardEvent.to;
    setPositions((prev) => {
      const copy = [...prev];
      copy[currentPlayer] = destination;
      return copy;
    });

    if (destination >= 100) {
      setBoardEvent(null);
      triggerVictory(currentPlayer);
      return;
    }

    const msg =
      boardEvent.type === 'ladder'
        ? `ஏணி வழியாக ${destination}-வது கட்டத்திற்கு ஏறினீர்கள்!`
        : `${destination}-வது கட்டத்திற்குச் சென்றீர்கள் — பொறுமையுடன் தொடர்வோம்!`;
    finishTurn(msg);
  };

  // Gold Star Quiz Tile resolution
  const handleAnswerBonusQuiz = (option) => {
    if (!currentQuiz || quizStatus !== 'answering') return;
    setSelectedOption(option);

    if (option === currentQuiz.correctAnswer) {
      playSfx('star');
      addStars(1);
      setQuizStatus('correct');
    } else {
      playSfx('wrong');
      setQuizStatus('wrong');
    }
  };

  const handleFinishBonusQuiz = () => {
    const wonBonus = quizStatus === 'correct';
    setCurrentQuiz(null);
    if (wonBonus) {
      animateTokenSteps(currentPlayer, positions[currentPlayer], 2);
    } else {
      finishTurn('அடுத்த வீரரின் முறை!');
    }
  };

  const activePlayerLabel = playerCount === 2 ? `வீரர் ${currentPlayer + 1}` : 'உங்கள் முறை';

  return (
    <section lang="ta" className="w-full max-w-7xl flex flex-col gap-gutter-lg font-['Noto_Sans_Tamil']">
      {/* Top Header Bar: Title + 1P/2P Toggle + Restart */}
      <div className="w-full rounded-xl bg-primary text-on-primary px-gutter-lg sm:px-gutter-xl py-gutter-md shadow-[0_12px_32px_-8px_rgba(13,148,136,0.28)] flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-tamil text-[20px] sm:text-[24px] font-bold leading-snug">
            {activeBoard.title}
          </h2>
          <p className="font-tamil text-[13px] sm:text-[14px] text-primary-container">
            {activeBoard.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-xs shrink-0">
          <div className="inline-flex items-center bg-white/15 rounded-full p-1 gap-1">
            <button
              type="button"
              onClick={() => resetGame(1, activeBoardId)}
              aria-pressed={playerCount === 1}
              className={`px-gutter-md py-1 rounded-full font-tamil text-[13px] font-bold transition-colors cursor-pointer ${
                playerCount === 1 ? 'bg-secondary text-on-secondary' : 'text-white hover:bg-white/15'
              }`}
            >
              1 வீரர்
            </button>
            <button
              type="button"
              onClick={() => resetGame(2, activeBoardId)}
              aria-pressed={playerCount === 2}
              className={`px-gutter-md py-1 rounded-full font-tamil text-[13px] font-bold transition-colors cursor-pointer ${
                playerCount === 2 ? 'bg-secondary text-on-secondary' : 'text-white hover:bg-white/15'
              }`}
            >
              2 வீரர்கள்
            </button>
          </div>

          <button
            type="button"
            onClick={() => resetGame(playerCount, activeBoardId)}
            className="inline-flex items-center gap-1 px-gutter-md py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white font-tamil text-[13px] font-bold cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              replay
            </span>
            <span>புதிய ஆட்டம்</span>
          </button>
        </div>
      </div>

      {/* Board Selector Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
        {BOARDS.map((board) => {
          const isSelected = board.id === activeBoardId;
          return (
            <button
              key={board.id}
              type="button"
              onClick={() => resetGame(playerCount, board.id)}
              aria-pressed={isSelected}
              className={`px-gutter-lg py-gutter-sm rounded-full font-tamil text-[14px] sm:text-[15px] font-bold transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 ${
                isSelected
                  ? 'bg-primary text-on-primary shadow-[0_3px_0_#005049]'
                  : 'bg-surface-container text-on-surface-variant border border-outline-variant hover:border-deep-emerald-teal'
              }`}
            >
              {board.tabLabel}
            </button>
          );
        })}
      </div>

      {/* Main Split: 10x10 Board + Turn Control Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left/Center: 10x10 Zig-Zag Board */}
        <div className="lg:col-span-8 w-full">
          <div className="w-full rounded-xl bg-surface-container border-2 border-[#0D9488]/30 border-b-4 border-b-[#0D9488]/40 p-2 sm:p-gutter-md shadow-[0_14px_36px_-10px_rgba(13,148,136,0.18)]">
            <div className="w-full overflow-x-auto pb-1">
              <div ref={boardRef} className="relative min-w-[680px] w-full aspect-square select-none">
                {/* SVG Overlay for Ladders & Snakes (semi-transparent so tile text stays readable on top) */}
                <svg
                  className="pointer-events-none absolute inset-0 w-full h-full z-10 opacity-65 overflow-visible"
                  aria-hidden="true"
                >
                  {/* Ladders (Emerald & Gold) */}
                  {overlayGeometry.ladders.map((ladder) => {
                    const dx = ladder.end.x - ladder.start.x;
                    const dy = ladder.end.y - ladder.start.y;
                    const len = Math.hypot(dx, dy) || 1;
                    const px = (-dy / len) * 5;
                    const py = (dx / len) * 5;
                    const rungs = Math.max(3, Math.floor(len / 22));

                    return (
                      <g key={`ladder-${ladder.from}`}>
                        <line
                          x1={ladder.start.x + px}
                          y1={ladder.start.y + py}
                          x2={ladder.end.x + px}
                          y2={ladder.end.y + py}
                          stroke="#0D9488"
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                        <line
                          x1={ladder.start.x - px}
                          y1={ladder.start.y - py}
                          x2={ladder.end.x - px}
                          y2={ladder.end.y - py}
                          stroke="#0D9488"
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                        {Array.from({ length: rungs }, (_, idx) => {
                          const t = (idx + 1) / (rungs + 1);
                          const rx = ladder.start.x + dx * t;
                          const ry = ladder.start.y + dy * t;
                          return (
                            <line
                              key={idx}
                              x1={rx + px}
                              y1={ry + py}
                              x2={rx - px}
                              y2={ry - py}
                              stroke="#F59E0B"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                            />
                          );
                        })}
                      </g>
                    );
                  })}

                  {/* Snakes (Soft Coral & Violet) */}
                  {overlayGeometry.snakes.map((snake) => {
                    const pathD = buildSnakeCurvePath(
                      snake.start.x,
                      snake.start.y,
                      snake.end.x,
                      snake.end.y
                    );
                    return (
                      <g key={`snake-${snake.from}`}>
                        <path
                          d={pathD}
                          fill="none"
                          stroke="#FB7185"
                          strokeWidth="5.5"
                          strokeLinecap="round"
                        />
                        <path
                          d={pathD}
                          fill="none"
                          stroke="#8B5CF6"
                          strokeWidth="2"
                          strokeDasharray="4 6"
                          strokeLinecap="round"
                        />
                        <circle cx={snake.start.x} cy={snake.start.y} r="5" fill="#E11D48" stroke="#FFFDF7" strokeWidth="1.5" />
                      </g>
                    );
                  })}
                </svg>

                {/* 10x10 Grid (no z-index on grid/cell so z-20 inner content renders cleanly above z-10 SVG) */}
                <div className="w-full h-full grid grid-cols-10 grid-rows-10 gap-1">
                  {boardCells.map(({ num, visualRow, visualCol }) => {
                    const isStart = num === 1;
                    const isFinish = num === 100;
                    const isQuizTile = activeQuizTiles.includes(num);
                    const ladderInfo = activeLadders[num];
                    const snakeInfo = activeSnakes[num];
                    const isLadderStart = Boolean(ladderInfo);
                    const isSnakeHead = Boolean(snakeInfo);
                    const altTint = (visualRow + visualCol) % 2 === 0;

                    const hasP1 = positions[0] === num;
                    const hasP2 = playerCount === 2 && positions[1] === num;

                    let tileBg = altTint ? 'bg-[#FFFDF7] border-outline-variant/70' : 'bg-[#F2FAF8] border-outline-variant/70';
                    if (isStart) tileBg = 'bg-emerald-100/80 border-emerald-400';
                    else if (isFinish) tileBg = 'bg-secondary border-amber-500';
                    else if (isQuizTile) tileBg = 'bg-amber-50 border-amber-300';
                    else if (isLadderStart) tileBg = 'bg-emerald-50 border-emerald-300';
                    else if (isSnakeHead) tileBg = 'bg-rose-50 border-rose-300';

                    const quizTileLabel = activeBoard.quizLabels?.[num] || 'கேள்வி';
                    const isSpecial = isStart || isFinish || isQuizTile || isLadderStart || isSnakeHead;

                    const handleInspectTile = () => {
                      if (!isSpecial) {
                        setInspectedTile(null);
                        return;
                      }
                      playSfx('tap');
                      if (isStart) {
                        setInspectedTile({ num, kind: 'start', title: activeBoard.startLabel });
                      } else if (isFinish) {
                        setInspectedTile({ num, kind: 'finish', title: activeBoard.finishLabel });
                      } else if (ladderInfo) {
                        setInspectedTile({
                          num,
                          kind: 'ladder',
                          title: ladderInfo.label,
                          targetText: `▲ ${ladderInfo.to}-க்கு`,
                        });
                      } else if (snakeInfo) {
                        setInspectedTile({
                          num,
                          kind: 'snake',
                          title: snakeInfo.label,
                          targetText: `▼ ${snakeInfo.to}-க்கு`,
                        });
                      } else if (isQuizTile) {
                        setInspectedTile({
                          num,
                          kind: 'quiz',
                          title: quizTileLabel,
                          targetText: '+1 ★ & +2 படிகள்',
                        });
                      }
                    };

                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={handleInspectTile}
                        ref={(el) => {
                          tileRefs.current[num] = el;
                        }}
                        title={
                          isStart
                            ? `1 - ${activeBoard.startLabel}`
                            : isFinish
                            ? `100 - ${activeBoard.finishLabel}`
                            : ladderInfo
                            ? `${num} (▲ ${ladderInfo.to}-க்கு): ${ladderInfo.label}`
                            : snakeInfo
                            ? `${num} (▼ ${snakeInfo.to}-க்கு): ${snakeInfo.label}`
                            : isQuizTile
                            ? `${num} - ${quizTileLabel}`
                            : String(num)
                        }
                        className={`relative rounded-md border p-1 text-left overflow-hidden flex flex-col justify-between transition-shadow ${
                          isSpecial ? 'cursor-pointer hover:ring-2 hover:ring-deep-emerald-teal/40' : 'cursor-default'
                        } ${inspectedTile?.num === num ? 'ring-2 ring-primary' : ''} ${tileBg}`}
                      >
                        {/* Foreground Layer (z-20 above z-10 SVG lines) */}
                        <div className="relative z-20 w-full h-full flex flex-col justify-between gap-0.5">
                          {/* Top Corner: Tile Number + Destination / Star Indicator */}
                          <div className="w-full flex items-start justify-between gap-0.5">
                            <span
                              className={`font-label font-extrabold leading-none text-[10px] ${
                                isFinish
                                  ? 'text-on-secondary'
                                  : isLadderStart
                                  ? 'text-emerald-900'
                                  : isSnakeHead
                                  ? 'text-rose-900'
                                  : isQuizTile
                                  ? 'text-amber-900'
                                  : 'text-on-surface-variant'
                              }`}
                            >
                              {num}
                            </span>

                            {isLadderStart && (
                              <span className="font-tamil text-[7.5px] font-bold text-emerald-800 bg-emerald-200/80 px-1 rounded leading-tight shrink-0">
                                ▲ {ladderInfo.to}-க்கு
                              </span>
                            )}

                            {isSnakeHead && (
                              <span className="font-tamil text-[7.5px] font-bold text-rose-800 bg-rose-200/80 px-1 rounded leading-tight shrink-0">
                                ▼ {snakeInfo.to}-க்கு
                              </span>
                            )}

                            {isQuizTile && (
                              <span
                                className="material-symbols-outlined text-[13px] text-amber-500 shrink-0"
                                style={{ fontVariationSettings: "'FILL' 1" }}
                                aria-hidden="true"
                              >
                                star
                              </span>
                            )}

                            {isFinish && (
                              <span
                                className="material-symbols-outlined text-[14px] text-on-secondary shrink-0"
                                style={{ fontVariationSettings: "'FILL' 1" }}
                                aria-hidden="true"
                              >
                                emoji_events
                              </span>
                            )}
                          </div>

                          {/* Exact Tamil Wording Inside Square */}
                          {isStart && (
                            <span className="font-tamil text-[8px] font-bold text-emerald-950 leading-[1.15] line-clamp-3">
                              {activeBoard.startLabel}
                            </span>
                          )}

                          {isFinish && (
                            <span className="font-tamil text-[8px] font-bold text-on-secondary leading-[1.15] line-clamp-3">
                              {activeBoard.finishLabel}
                            </span>
                          )}

                          {isLadderStart && (
                            <span className="font-tamil text-[8px] font-bold text-emerald-950 leading-[1.15] line-clamp-3">
                              {ladderInfo.label}
                            </span>
                          )}

                          {isSnakeHead && (
                            <span className="font-tamil text-[8px] font-bold text-rose-950 leading-[1.15] line-clamp-3">
                              {snakeInfo.label}
                            </span>
                          )}

                          {isQuizTile && (
                            <span className="font-tamil text-[8.5px] font-bold text-amber-950 leading-[1.15] text-center my-auto">
                              {quizTileLabel}
                            </span>
                          )}
                        </div>

                        {/* Player Tokens Overlay (z-30) */}
                        {(hasP1 || hasP2) && (
                          <div className="absolute bottom-1 right-1 z-30 flex items-center justify-center gap-0.5">
                            {hasP1 && (
                              <span
                                title="வீரர் 1"
                                className="w-5 h-5 rounded-full bg-[#0D9488] text-white border-2 border-white shadow-md flex items-center justify-center text-[10px] font-extrabold"
                              >
                                {playerCount === 2 ? '1' : '★'}
                              </span>
                            )}
                            {hasP2 && (
                              <span
                                title="வீரர் 2"
                                className="w-5 h-5 rounded-full bg-[#F59E0B] text-[#2A1700] border-2 border-white shadow-md flex items-center justify-center text-[10px] font-extrabold"
                              >
                                2
                              </span>
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Tile Inspector Mini-Card (Tap any special square) */}
            {inspectedTile && (
              <div
                className={`mt-gutter-sm rounded-lg border px-gutter-md py-gutter-sm flex items-center justify-between gap-2 ${
                  inspectedTile.kind === 'ladder' || inspectedTile.kind === 'start'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : inspectedTile.kind === 'snake'
                    ? 'bg-rose-50 border-rose-300 text-rose-950'
                    : 'bg-amber-50 border-amber-300 text-amber-950'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2 font-tamil text-[13px] font-bold">
                  <span className="px-2 py-0.5 rounded-full bg-white/80 text-[12px]">
                    கட்டம் {inspectedTile.num}
                  </span>
                  <span>{inspectedTile.title}</span>
                  {inspectedTile.targetText && (
                    <span className="px-2 py-0.5 rounded-full bg-white/90 text-[12px]">
                      {inspectedTile.targetText}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedTile(null)}
                  aria-label="மூடு"
                  className="w-6 h-6 rounded-full bg-white/70 hover:bg-white flex items-center justify-center text-on-surface-variant cursor-pointer shrink-0"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
            )}

            {/* Compact Board Legend */}
            <div className="mt-gutter-sm flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] sm:text-[12px] font-tamil text-on-surface-variant">
              <span>1: {activeBoard.startLabel}</span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0D9488] inline-block" /> ஏணி (நற்செயல்)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FB7185] inline-block" /> நினைவூட்டல் (தவ்பா)
              </span>
              <span>100: {activeBoard.finishLabel}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Player Positions + Turn Action Panel */}
        <div className="lg:col-span-4 w-full flex flex-col gap-gutter-md">
          {/* Player Cards */}
          <div className={`grid ${playerCount === 2 ? 'grid-cols-2' : 'grid-cols-1'} gap-gutter-sm`}>
            <div
              className={`rounded-xl border p-gutter-md flex items-center justify-between ${
                currentPlayer === 0 && phase !== 'victory'
                  ? 'bg-primary-container/60 border-[#0D9488] border-b-4'
                  : 'bg-surface-container border-outline-variant'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-[#0D9488] text-white font-label text-[12px] font-extrabold flex items-center justify-center">
                  {playerCount === 2 ? '1' : '★'}
                </span>
                <span className="font-tamil text-[14px] font-bold text-on-surface">
                  {playerCount === 2 ? 'வீரர் 1' : 'உங்கள் நிலை'}
                </span>
              </div>
              <span className="font-label text-[18px] font-extrabold text-primary tabular-nums">
                {positions[0]} / 100
              </span>
            </div>

            {playerCount === 2 && (
              <div
                className={`rounded-xl border p-gutter-md flex items-center justify-between ${
                  currentPlayer === 1 && phase !== 'victory'
                    ? 'bg-secondary-container border-[#F59E0B] border-b-4'
                    : 'bg-surface-container border-outline-variant'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-[#F59E0B] text-[#2A1700] font-label text-[12px] font-extrabold flex items-center justify-center">
                    2
                  </span>
                  <span className="font-tamil text-[14px] font-bold text-on-surface">
                    வீரர் 2
                  </span>
                </div>
                <span className="font-label text-[18px] font-extrabold text-[#B45309] tabular-nums">
                  {positions[1]} / 100
                </span>
              </div>
            )}
          </div>

          {/* Interactive Action Card */}
          <article className="w-full bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl p-gutter-lg shadow-[0_12px_32px_-8px_rgba(13,148,136,0.14)] flex flex-col gap-gutter-md">
            {/* Phase 1: Turn Action Picker */}
            {phase === 'choosing' && (
              <>
                <div className="flex flex-col gap-1">
                  <span className="inline-flex self-start px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container font-tamil text-[12px] font-bold">
                    {activePlayerLabel}
                  </span>
                  <h3 className="font-tamil text-[20px] font-bold text-on-surface pt-1">
                    உங்கள் வழியைத் தேர்ந்தெடுக்கவும்
                  </h3>
                  <p className="font-tamil text-[14px] text-on-surface-variant">
                    முன்னேற கீழே உள்ள இரண்டில் ஒன்றைத் தேர்ந்தெடுங்கள்:
                  </p>
                </div>

                <div className="flex flex-col gap-gutter-sm">
                  <button
                    type="button"
                    onClick={handleChooseDeedCard}
                    className="w-full text-left rounded-xl bg-secondary-container border-2 border-[#F59E0B] border-b-4 border-b-[#CA8100] p-gutter-md hover:brightness-[1.02] active:translate-y-0.5 transition-transform cursor-pointer flex items-center justify-between gap-gutter-sm"
                  >
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-11 h-11 rounded-full bg-secondary text-on-secondary flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                          volunteer_activism
                        </span>
                      </span>
                      <div className="flex flex-col">
                        <span className="font-tamil text-[16px] font-bold text-on-secondary-container">
                          நற்செயல் அட்டை எடு
                        </span>
                        <span className="font-tamil text-[12px] text-on-secondary-container/80">
                          திக்ர் அல்லது நல்ல செயல் செய்து +2 முதல் +6 படிகள் நகர்த்தலாம்
                        </span>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-[#B45309]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleStartQuizRun}
                    className="w-full text-left rounded-xl bg-primary-container/55 border-2 border-[#0D9488] border-b-4 border-b-[#006A61] p-gutter-md hover:brightness-[1.02] active:translate-y-0.5 transition-transform cursor-pointer flex items-center justify-between gap-gutter-sm"
                  >
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-11 h-11 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                          quiz
                        </span>
                      </span>
                      <div className="flex flex-col">
                        <span className="font-tamil text-[16px] font-bold text-on-primary-container">
                          கேள்விக்குப் பதிலளி (அதிகபட்சம் {QUIZ_MAX_CONSECUTIVE})
                        </span>
                        <span className="font-tamil text-[12px] text-on-primary-container/80">
                          சரியான விடைக்கு +{QUIZ_STEPS_PER_CORRECT} படி (தொடர்ந்து 4 கேள்விகள் வரை)
                        </span>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-primary" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </>
            )}

            {/* Phase 2: Good Deed / Dhikr Mission Card */}
            {phase === 'deedCard' && activeDeedCard && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="px-gutter-md py-1 rounded-full bg-primary-container text-on-primary-container font-tamil text-[12px] font-bold">
                    {activeDeedCard.category}
                  </span>
                  <span className="px-gutter-md py-1 rounded-full bg-secondary text-on-secondary font-tamil text-[13px] font-bold shadow-[0_3px_0_#CA8100]">
                    +{activeDeedCard.steps} படிகள்
                  </span>
                </div>

                <h3 className="font-tamil text-[20px] font-bold text-on-surface">
                  {activeDeedCard.title}
                </h3>

                <div className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-md">
                  <p className="font-tamil text-[16px] font-semibold text-on-surface leading-relaxed">
                    {activeDeedCard.task}
                  </p>
                </div>

                <p className="font-tamil text-[13px] font-semibold text-primary bg-primary-container/35 rounded-lg px-gutter-md py-gutter-sm">
                  {activeDeedCard.encouragement}
                </p>

                <button
                  type="button"
                  onClick={handleCompleteDeedCard}
                  className="w-full inline-flex items-center justify-center gap-1.5 bg-secondary text-on-secondary font-tamil text-[16px] font-bold px-gutter-xl py-gutter-md rounded-full shadow-[0_5px_0_#CA8100] hover:brightness-105 cursor-pointer"
                >
                  <span>செய்துவிட்டேன்! (+{activeDeedCard.steps} நகர்த்து)</span>
                </button>
              </>
            )}

            {/* Phase 3: Consecutive Tamil Quiz Run (max 4) */}
            {phase === 'quizRun' && currentQuiz && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-gutter-md py-1 rounded-full bg-primary text-on-primary font-tamil text-[13px] font-bold tabular-nums">
                    கேள்வி {quizRunIndex} / {QUIZ_MAX_CONSECUTIVE}
                  </span>
                  <span className="px-gutter-md py-1 rounded-full bg-secondary text-on-secondary font-tamil text-[13px] font-bold shadow-[0_3px_0_#CA8100] tabular-nums">
                    சேகரித்த படிகள்: {bankedSteps}
                  </span>
                </div>

                <p className="font-tamil text-[17px] sm:text-[18px] font-bold text-on-surface leading-relaxed">
                  {currentQuiz.question}
                </p>

                <div className="flex flex-col gap-2">
                  {currentQuiz.shuffledOptions.map((option, idx) => {
                    const isSelected = selectedOption === option;
                    const isCorrectOption = option === currentQuiz.correctAnswer;

                    let btnClasses =
                      'bg-surface-container-low border-outline-variant hover:border-deep-emerald-teal text-on-surface cursor-pointer';
                    if (quizStatus !== 'answering') {
                      if (isCorrectOption) {
                        btnClasses = 'bg-[#0D9488] border-[#006A61] text-white';
                      } else if (isSelected && !isCorrectOption) {
                        btnClasses = 'bg-[#FEE2E2] border-[#BA1A1A] text-[#BA1A1A]';
                      } else {
                        btnClasses = 'bg-surface-container-low border-outline-variant/60 text-on-surface-variant/70';
                      }
                    }

                    return (
                      <button
                        key={`${currentQuiz.id}-${idx}`}
                        type="button"
                        disabled={quizStatus !== 'answering'}
                        onClick={() => handleAnswerQuizRun(option)}
                        className={`w-full min-h-[48px] text-left rounded-xl border border-b-4 px-gutter-md py-2 font-tamil text-[14px] sm:text-[15px] font-semibold flex items-center justify-between gap-2 transition-colors ${btnClasses}`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-bold opacity-80">{OPTION_LETTERS[idx]}.</span>
                          <span>{option}</span>
                        </div>
                        {quizStatus !== 'answering' && isCorrectOption && (
                          <span className="material-symbols-outlined text-[20px] text-white shrink-0" aria-hidden="true">
                            check_circle
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {quizStatus === 'correct' && (
                  <div className="flex flex-col gap-2 pt-1">
                    <p className="font-tamil text-[14px] font-bold text-deep-emerald-teal">
                      சரியான விடை! (+{QUIZ_STEPS_PER_CORRECT} படி சேகரிக்கப்பட்டது)
                    </p>
                    {quizRunIndex < QUIZ_MAX_CONSECUTIVE ? (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleContinueQuizRun}
                          className="flex-1 bg-primary text-on-primary font-tamil text-[14px] font-bold px-gutter-md py-gutter-sm rounded-full shadow-[0_4px_0_#005049] hover:brightness-105 cursor-pointer"
                        >
                          அடுத்த கேள்வி →
                        </button>
                        <button
                          type="button"
                          onClick={handleMoveWithBankedSteps}
                          className="flex-1 bg-secondary text-on-secondary font-tamil text-[14px] font-bold px-gutter-md py-gutter-sm rounded-full shadow-[0_4px_0_#CA8100] hover:brightness-105 cursor-pointer"
                        >
                          போதும், +{bankedSteps} நகர்த்து
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleMoveWithBankedSteps}
                        className="w-full bg-secondary text-on-secondary font-tamil text-[15px] font-bold px-gutter-lg py-gutter-sm rounded-full shadow-[0_4px_0_#CA8100] hover:brightness-105 cursor-pointer"
                      >
                        சிறப்பு! +{bankedSteps} நகர்த்து
                      </button>
                    )}
                  </div>
                )}

                {quizStatus === 'wrong' && (
                  <div className="flex flex-col gap-2 pt-1">
                    <p className="font-tamil text-[14px] font-bold text-[#BA1A1A]">
                      தவறான விடை — சரியான விடை பச்சை நிறத்தில் உள்ளது.
                    </p>
                    <button
                      type="button"
                      onClick={handleMoveWithBankedSteps}
                      className="w-full bg-secondary text-on-secondary font-tamil text-[15px] font-bold px-gutter-lg py-gutter-sm rounded-full shadow-[0_4px_0_#CA8100] hover:brightness-105 cursor-pointer"
                    >
                      {bankedSteps > 0 ? `+${bankedSteps} படிகள் நகர்த்து` : 'தொடர்க (0 படிகள்)'}
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Phase 4: Moving Animation */}
            {phase === 'moving' && (
              <div className="py-gutter-lg flex flex-col items-center text-center gap-gutter-sm">
                <span className="material-symbols-outlined text-[36px] text-primary animate-bounce" aria-hidden="true">
                  directions_walk
                </span>
                <p className="font-tamil text-[18px] font-bold text-on-surface">
                  காய்கள் நகர்கின்றன...
                </p>
              </div>
            )}

            {/* Phase 5: Ladder / Snake Board Event */}
            {phase === 'boardEvent' && boardEvent && (
              <div className="flex flex-col items-center text-center gap-gutter-md py-gutter-sm">
                <div
                  className={`w-14 h-14 rounded-full flex items-center justify-center ${
                    boardEvent.type === 'ladder'
                      ? 'bg-[#CCFBF1] text-[#006A61]'
                      : 'bg-[#FFE4E6] text-[#BE123C]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[30px]" aria-hidden="true">
                    {boardEvent.type === 'ladder' ? 'trending_up' : 'trending_down'}
                  </span>
                </div>

                <h3 className="font-tamil text-[20px] font-bold text-on-surface">
                  {boardEvent.type === 'ladder' ? 'நற்செயல் ஏணி! மாஷா அல்லாஹ்!' : 'நினைவூட்டல் & தவ்பா!'}
                </h3>

                <p className="font-tamil text-[16px] font-semibold text-on-surface-variant">
                  {boardEvent.label} ({boardEvent.from} → {boardEvent.to})
                </p>

                {boardEvent.type === 'snake' && (
                  <p className="font-tamil text-[13px] text-[#BE123C] bg-[#FFE4E6]/60 rounded-lg px-gutter-md py-2">
                    தவறு நேர்ந்தால் அஸ்தக்ஃபிருல்லாஹ் சொல்லித் திருத்திக் கொண்டு மீண்டும் முயற்சிப்போம்!
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleResolveBoardEvent}
                  className="w-full bg-secondary text-on-secondary font-tamil text-[16px] font-bold px-gutter-xl py-gutter-sm rounded-full shadow-[0_5px_0_#CA8100] hover:brightness-105 cursor-pointer"
                >
                  {boardEvent.type === 'ladder' ? 'மேலே ஏறுக! ↑' : 'தொடர்ந்து முயற்சிப்போம் →'}
                </button>
              </div>
            )}

            {/* Phase 6: Gold Star Bonus Quiz Tile */}
            {phase === 'bonusQuiz' && currentQuiz && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 px-gutter-md py-1 rounded-full bg-secondary text-on-secondary font-tamil text-[12px] font-bold">
                    <span className="material-symbols-outlined text-[15px]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">
                      star
                    </span>
                    <span>தங்க நட்சத்திரக் கேள்வி!</span>
                  </span>
                  <span className="font-tamil text-[12px] font-bold text-primary">
                    +1 ★ & +2 படிகள்
                  </span>
                </div>

                <p className="font-tamil text-[17px] font-bold text-on-surface leading-relaxed">
                  {currentQuiz.question}
                </p>

                <div className="flex flex-col gap-2">
                  {currentQuiz.shuffledOptions.map((option, idx) => {
                    const isSelected = selectedOption === option;
                    const isCorrectOption = option === currentQuiz.correctAnswer;
                    let btnClasses =
                      'bg-surface-container-low border-outline-variant hover:border-deep-emerald-teal text-on-surface cursor-pointer';
                    if (quizStatus !== 'answering') {
                      if (isCorrectOption) btnClasses = 'bg-[#0D9488] border-[#006A61] text-white';
                      else if (isSelected) btnClasses = 'bg-[#FEE2E2] border-[#BA1A1A] text-[#BA1A1A]';
                    }
                    return (
                      <button
                        key={`bonus-${currentQuiz.id}-${idx}`}
                        type="button"
                        disabled={quizStatus !== 'answering'}
                        onClick={() => handleAnswerBonusQuiz(option)}
                        className={`w-full min-h-[46px] text-left rounded-xl border border-b-4 px-gutter-md py-2 font-tamil text-[14px] font-semibold flex items-center justify-between gap-2 ${btnClasses}`}
                      >
                        <span>{option}</span>
                      </button>
                    );
                  })}
                </div>

                {quizStatus !== 'answering' && (
                  <button
                    type="button"
                    onClick={handleFinishBonusQuiz}
                    className="w-full bg-secondary text-on-secondary font-tamil text-[15px] font-bold px-gutter-lg py-gutter-sm rounded-full shadow-[0_4px_0_#CA8100] cursor-pointer"
                  >
                    {quizStatus === 'correct' ? 'சிறப்பு! +1 ★ & +2 படிகள் நகர்த்து!' : 'தொடர்க →'}
                  </button>
                )}
              </>
            )}

            {/* Phase 7: Victory Overlay */}
            {phase === 'victory' && (
              <div className="py-gutter-md flex flex-col items-center text-center gap-gutter-md">
                <div className="w-16 h-16 rounded-full bg-secondary text-on-secondary shadow-[0_4px_0_#CA8100] flex items-center justify-center">
                  <span
                    className="material-symbols-outlined text-[34px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                    aria-hidden="true"
                  >
                    emoji_events
                  </span>
                </div>
                <h3 className="font-tamil text-[22px] font-bold text-on-surface">
                  {activeBoard.finishLabel}!
                </h3>
                <p className="font-tamil text-[15px] text-primary font-semibold">
                  {playerCount === 2 ? `வீரர் ${winnerIndex + 1} வெற்றி பெற்று ` : 'நீங்கள் '}
                  +5 நட்சத்திரங்கள் பெற்றுள்ளீர்கள்!
                </p>
                <button
                  type="button"
                  onClick={() => resetGame(playerCount, activeBoardId)}
                  className="inline-flex items-center justify-center gap-1.5 bg-secondary text-on-secondary font-tamil text-[16px] font-bold px-gutter-xl py-gutter-sm rounded-full shadow-[0_5px_0_#CA8100] hover:brightness-105 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    replay
                  </span>
                  <span>மீண்டும் விளையாடு</span>
                </button>
              </div>
            )}
          </article>

          {/* Status Feed */}
          <p role="status" aria-live="polite" className="font-tamil text-[13px] font-semibold text-on-surface-variant text-center px-2">
            {statusLog}
          </p>
        </div>
      </div>
    </section>
  );
}
