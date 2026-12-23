import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppState } from '../context/AppContext';
import {
  RIDDLE_SECTIONS,
  RIDDLE_TIMER_SECONDS,
  TOTAL_RIDDLE_MARKS,
} from '../data/islamicRiddlesData';
import { useAudio } from '../hooks/useAudio';

function shuffleOptions(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatTimer(secondsLeft) {
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function IslamicRiddlesThumbnail() {
  return (
    <svg
      viewBox="0 0 320 240"
      className="w-full h-full block bg-surface-container-low"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="320" height="240" fill="#FFFDF7" />
      <circle cx="160" cy="120" r="98" fill="#E6FAF6" />

      {/* Puzzle Piece */}
      <g transform="translate(88, 92)">
        <path
          d="M 10 10 H 48 C 48 -4, 72 -4, 72 10 H 110 V 48 C 124 48, 124 72, 110 72 V 110 H 10 V 72 C 24 72, 24 48, 10 48 Z"
          fill="#0D9488"
          stroke="#006A61"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </g>

      {/* Glowing Lightbulb */}
      <g transform="translate(160, 104)">
        <circle cx="0" cy="-14" r="30" fill="#FDE68A" stroke="#F59E0B" strokeWidth="4" />
        <rect x="-12" y="14" width="24" height="14" rx="4" fill="#FFFDF7" stroke="#B45309" strokeWidth="2.5" />
        <text
          x="0"
          y="-5"
          textAnchor="middle"
          fill="#92400E"
          style={{ fontFamily: '"Nunito", sans-serif', fontSize: '26px', fontWeight: 800 }}
        >
          ?
        </text>
      </g>

      {/* Sparkle Stars */}
      <path d="M 74 58 L 76.5 64 L 82.5 66.5 L 76.5 69 L 74 75 L 71.5 69 L 65.5 66.5 L 71.5 64 Z" fill="#F59E0B" />
      <path d="M 244 64 L 246.5 70 L 252.5 72.5 L 246.5 75 L 244 81 L 241.5 75 L 235.5 72.5 L 241.5 70 Z" fill="#0D9488" />
    </svg>
  );
}

export default function IslamicRiddlesGame({ onRoundComplete, onResetModal }) {
  const { addStars } = useAppState();
  const { playSfx } = useAudio();

  const allQuestions = useMemo(
    () => RIDDLE_SECTIONS.flatMap((section) => section.items),
    []
  );

  const [sectionIdx, setSectionIdx] = useState(0);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [solvedIds, setSolvedIds] = useState([]);
  const [hintUsedIds, setHintUsedIds] = useState([]);
  const [revealedHintIds, setRevealedHintIds] = useState([]);
  const [baseScore, setBaseScore] = useState(0);
  const [bonusScore, setBonusScore] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(RIDDLE_TIMER_SECONDS);
  const [isPaused, setIsPaused] = useState(false);
  const [wrongOption, setWrongOption] = useState(null);
  const [justSolvedId, setJustSolvedId] = useState(null);
  const [isFinished, setIsFinished] = useState(false);
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [gameSeed, setGameSeed] = useState(0);
  const [feedback, setFeedback] = useState(
    'சரியான விடையைத் தேர்ந்தெடுக்கவும் — பகுதி 1-ல் குறிப்பு இல்லாமல் விடையளித்தால் +2 போனஸ்!'
  );

  const shuffledOptionsMap = useMemo(() => {
    const map = {};
    allQuestions.forEach((item) => {
      map[item.id] = shuffleOptions(item.options);
    });
    return map;
  }, [allQuestions, gameSeed]);

  const advanceTimerRef = useRef(null);
  const wrongTimerRef = useRef(null);
  const starsAwardedRef = useRef(false);

  const activeSection = RIDDLE_SECTIONS[sectionIdx];
  const currentItem = activeSection.items[questionIdx];

  // 15:00 Countdown Timer
  useEffect(() => {
    if (isFinished || isPaused) return undefined;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isFinished, isPaused]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
    };
  }, []);

  const handleReplay = useCallback(() => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
    starsAwardedRef.current = false;
    onResetModal?.();
    playSfx('tap');
    setSectionIdx(0);
    setQuestionIdx(0);
    setSolvedIds([]);
    setHintUsedIds([]);
    setRevealedHintIds([]);
    setBaseScore(0);
    setBonusScore(0);
    setSecondsLeft(RIDDLE_TIMER_SECONDS);
    setIsPaused(false);
    setWrongOption(null);
    setJustSolvedId(null);
    setIsFinished(false);
    setShowAnswerKey(false);
    setGameSeed((s) => s + 1);
    setFeedback(
      'சரியான விடையைத் தேர்ந்தெடுக்கவும் — பகுதி 1-ல் குறிப்பு இல்லாமல் விடையளித்தால் +2 போனஸ்!'
    );
  }, [onResetModal, playSfx]);

  const finishGame = useCallback(
    (finalBase, finalBonus) => {
      setIsFinished(true);
      if (!starsAwardedRef.current) {
        starsAwardedRef.current = true;
        addStars(5);
        playSfx('star');
      }
      onRoundComplete?.({
        earnedStars: 5,
        rewardTitle: 'மாஷா அல்லாஹ்!',
        rewardSubtitle: `மதிப்பெண்: ${finalBase} / ${TOTAL_RIDDLE_MARKS}${
          finalBonus > 0 ? ` (+${finalBonus} போனஸ்)` : ''
        } • +5 நட்சத்திரங்கள் பெற்றுள்ளீர்கள்!`,
        playAgainLabel: 'மீண்டும் விளையாடு',
        onPlayAgain: handleReplay,
      });
    },
    [addStars, handleReplay, onRoundComplete, playSfx]
  );

  const moveToNextUnsolved = useCallback(
    (nextSolvedIds, updatedBase, updatedBonus) => {
      if (nextSolvedIds.length === allQuestions.length) {
        finishGame(updatedBase, updatedBonus);
        return;
      }

      // First look for next unsolved inside current section
      const nextInCurrent = activeSection.items.findIndex(
        (item, idx) => idx > questionIdx && !nextSolvedIds.includes(item.id)
      );
      if (nextInCurrent !== -1) {
        setQuestionIdx(nextInCurrent);
        setWrongOption(null);
        setJustSolvedId(null);
        return;
      }

      // Otherwise find next section with an unsolved item
      for (let sOffset = 1; sOffset <= RIDDLE_SECTIONS.length; sOffset += 1) {
        const nextSecIdx = (sectionIdx + sOffset) % RIDDLE_SECTIONS.length;
        const nextSec = RIDDLE_SECTIONS[nextSecIdx];
        const firstUnsolvedIdx = nextSec.items.findIndex(
          (item) => !nextSolvedIds.includes(item.id)
        );
        if (firstUnsolvedIdx !== -1) {
          setSectionIdx(nextSecIdx);
          setQuestionIdx(firstUnsolvedIdx);
          setWrongOption(null);
          setJustSolvedId(null);
          return;
        }
      }
    },
    [activeSection.items, allQuestions.length, finishGame, questionIdx, sectionIdx]
  );

  const handleUseHint = () => {
    if (!currentItem || isFinished) return;
    if (hintUsedIds.includes(currentItem.id) || solvedIds.includes(currentItem.id)) return;
    playSfx('tap');
    setHintUsedIds((prev) => [...prev, currentItem.id]);
    setRevealedHintIds((prev) => [...prev, currentItem.id]);
    setFeedback(`குறிப்பு: ${currentItem.hint}`);
  };

  const handleSelectOption = (option) => {
    if (!currentItem || isFinished || justSolvedId === currentItem.id) return;
    if (solvedIds.includes(currentItem.id)) return;

    if (option === currentItem.answer) {
      const usedHint = hintUsedIds.includes(currentItem.id);
      const earnedBase = currentItem.marks;
      const earnedBonus = currentItem.part === 1 && !usedHint ? currentItem.bonusMarks : 0;

      const updatedBase = baseScore + earnedBase;
      const updatedBonus = bonusScore + earnedBonus;
      const nextSolvedIds = [...solvedIds, currentItem.id];

      setBaseScore(updatedBase);
      setBonusScore(updatedBonus);
      setSolvedIds(nextSolvedIds);
      setWrongOption(null);
      setJustSolvedId(currentItem.id);
      playSfx('correct');

      setFeedback(
        earnedBonus > 0
          ? `சரியான விடை! +${earnedBase} மதிப்பெண் (+${earnedBonus} போனஸ்)!`
          : `சரியான விடை! +${earnedBase} மதிப்பெண்!`
      );

      advanceTimerRef.current = setTimeout(() => {
        moveToNextUnsolved(nextSolvedIds, updatedBase, updatedBonus);
      }, 800);
    } else {
      playSfx('wrong');
      setWrongOption(option);
      setFeedback('தவறான விடை — மீண்டும் முயற்சிக்கவும்!');
      if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = setTimeout(() => {
        setWrongOption(null);
      }, 650);
    }
  };

  const handleSwitchSection = (targetSecIdx) => {
    if (isFinished) return;
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    playSfx('tap');
    setSectionIdx(targetSecIdx);
    const targetSec = RIDDLE_SECTIONS[targetSecIdx];
    const firstUnsolved = targetSec.items.findIndex((it) => !solvedIds.includes(it.id));
    setQuestionIdx(firstUnsolved !== -1 ? firstUnsolved : 0);
    setWrongOption(null);
    setJustSolvedId(null);
  };

  const isCurrentSolved = currentItem ? solvedIds.includes(currentItem.id) : false;
  const isHintRevealed = currentItem ? revealedHintIds.includes(currentItem.id) : false;
  const currentOptions = currentItem ? shuffledOptionsMap[currentItem.id] || currentItem.options : [];

  return (
    <section lang="ta" className="w-full max-w-4xl flex flex-col gap-gutter-lg font-['Noto_Sans_Tamil']">
      {/* Top Bar: Title + Score + Bonus + 15:00 Timer */}
      <div className="w-full rounded-xl bg-primary text-on-primary px-gutter-lg sm:px-gutter-xl py-gutter-md shadow-[0_12px_32px_-8px_rgba(13,148,136,0.28)] flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-tamil text-[20px] sm:text-[24px] font-bold leading-snug">
            இஸ்லாமியப் புதிர் &amp; விடுகதை விளையாட்டு
          </h2>
          <p className="font-tamil text-[13px] sm:text-[14px] text-primary-container">
            3 பகுதிகள் • 12 கேள்விகள் • மொத்த மதிப்பெண்: 60
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-xs shrink-0">
          <span className="inline-flex items-center gap-1 bg-secondary text-on-secondary px-gutter-md py-1.5 rounded-full font-tamil text-label-sm font-bold shadow-[0_3px_0_#CA8100] tabular-nums">
            மதிப்பெண்: {baseScore} / {TOTAL_RIDDLE_MARKS}
          </span>

          {bonusScore > 0 && (
            <span className="inline-flex items-center gap-1 bg-[#FEF3C7] text-[#92400E] px-gutter-sm py-1.5 rounded-full font-tamil text-[12px] font-bold tabular-nums">
              +{bonusScore} போனஸ்
            </span>
          )}

          <button
            type="button"
            onClick={() => !isFinished && setIsPaused((p) => !p)}
            title={isPaused ? 'நேரத்தைத் தொடர்' : 'நேரத்தை நிறுத்து'}
            className="inline-flex items-center gap-1 bg-white/15 hover:bg-white/25 text-white px-gutter-md py-1.5 rounded-full font-label text-[13px] font-extrabold tabular-nums cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              {isPaused ? 'play_arrow' : 'timer'}
            </span>
            <span>{formatTimer(secondsLeft)}</span>
          </button>
        </div>
      </div>

      {/* 3 Section Tabs */}
      {!isFinished && (
        <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
          {RIDDLE_SECTIONS.map((section, idx) => {
            const isActive = idx === sectionIdx;
            const secSolvedCount = section.items.filter((it) => solvedIds.includes(it.id)).length;
            const isSecDone = secSolvedCount === section.items.length;

            return (
              <button
                key={section.id}
                type="button"
                onClick={() => handleSwitchSection(idx)}
                aria-pressed={isActive}
                className={`inline-flex items-center gap-1.5 px-gutter-md sm:px-gutter-lg py-gutter-sm rounded-full font-tamil text-[13px] sm:text-[14px] font-bold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-primary text-on-primary shadow-[0_3px_0_#005049]'
                    : 'bg-white/95 text-on-surface-variant border border-outline-variant hover:border-deep-emerald-teal'
                }`}
              >
                <span>{section.tabLabel}</span>
                {isSecDone && (
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    check_circle
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Final Results Screen OR Active Question Card */}
      {isFinished ? (
        <article className="w-full bg-white/95 border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl p-gutter-lg sm:p-gutter-xl shadow-[0_14px_36px_-10px_rgba(13,148,136,0.18)] flex flex-col items-center text-center gap-gutter-lg">
          <div className="w-20 h-20 rounded-full bg-secondary text-on-secondary shadow-[0_5px_0_#CA8100] flex items-center justify-center">
            <span
              className="material-symbols-outlined text-[42px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              emoji_events
            </span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <h3 className="font-tamil text-[24px] sm:text-[28px] font-bold text-on-surface">
              {secondsLeft === 0 && solvedIds.length < allQuestions.length
                ? 'நேரம் முடிந்தது!'
                : 'மாஷா அல்லாஹ்! அருமை!'}
            </h3>
            <p className="font-tamil text-[18px] font-bold text-primary">
              மொத்த மதிப்பெண்: {baseScore} / {TOTAL_RIDDLE_MARKS}
              {bonusScore > 0 ? ` (+${bonusScore} போனஸ் = ${baseScore + bonusScore})` : ''}
            </p>
            <p className="font-tamil text-[14px] text-on-surface-variant">
              விடையளித்த கேள்விகள்: {solvedIds.length} / {allQuestions.length} • +5 நட்சத்திரங்கள்!
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => {
                playSfx('tap');
                setShowAnswerKey((prev) => !prev);
              }}
              aria-expanded={showAnswerKey}
              className="inline-flex items-center gap-1.5 px-gutter-lg py-gutter-sm rounded-full bg-surface-container-high hover:bg-primary-container/50 text-primary font-tamil text-[14px] font-bold border border-outline-variant cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                fact_check
              </span>
              <span>விடைக் குறிப்புகள் (Answer Key)</span>
            </button>

            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1.5 px-gutter-xl py-gutter-sm rounded-full bg-secondary text-on-secondary font-tamil text-[15px] font-bold shadow-[0_5px_0_#CA8100] hover:brightness-105 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                replay
              </span>
              <span>மீண்டும் விளையாடு</span>
            </button>
          </div>

          {showAnswerKey && (
            <div className="w-full text-left border-t border-outline-variant/60 pt-gutter-md flex flex-col gap-gutter-sm">
              {RIDDLE_SECTIONS.map((sec) => (
                <div key={sec.id} className="flex flex-col gap-1.5">
                  <h4 className="font-tamil text-[14px] font-bold text-primary pt-1">
                    {sec.title}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {sec.items.map((item, idx) => (
                      <div
                        key={item.id}
                        className="rounded-lg bg-surface-container-low border border-outline-variant/70 px-gutter-md py-2 flex flex-col gap-0.5"
                      >
                        <span className="font-tamil text-[12px] text-on-surface-variant">
                          {idx + 1}. {item.prompt}
                        </span>
                        <span className="font-tamil text-[13px] font-bold text-emerald-700">
                          விடை: {item.answer}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      ) : (
        currentItem && (
          <article className="w-full bg-white/95 border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl p-gutter-lg sm:p-gutter-xl shadow-[0_14px_36px_-10px_rgba(13,148,136,0.18)] flex flex-col gap-gutter-md">
            {/* Section Title & Question Number + One-Time Hint Button */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-col gap-0.5">
                <span className="font-tamil text-[12px] sm:text-[13px] font-bold text-primary">
                  {activeSection.title}
                </span>
                <span className="font-tamil text-[14px] font-bold text-on-surface-variant tabular-nums">
                  கேள்வி {questionIdx + 1} / {activeSection.items.length} ({currentItem.marks} மதிப்பெண்
                  {currentItem.part === 1 ? ' + 2 போனஸ்' : ''})
                </span>
              </div>

              <button
                type="button"
                disabled={hintUsedIds.includes(currentItem.id) || isCurrentSolved}
                onClick={handleUseHint}
                className={`inline-flex items-center gap-1 px-gutter-md py-1.5 rounded-full font-tamil text-[13px] font-bold border transition-colors ${
                  hintUsedIds.includes(currentItem.id) || isCurrentSolved
                    ? 'bg-surface-container-high text-on-surface-variant/60 border-outline-variant cursor-not-allowed'
                    : 'bg-secondary-container text-on-secondary-container border-warm-gold/50 hover:brightness-95 cursor-pointer'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  lightbulb
                </span>
                <span>குறிப்பு / Hint</span>
              </button>
            </div>

            {/* Large Visual Emoji Clue + Tamil Prompt */}
            <div className="rounded-xl bg-surface-container-low border border-outline-variant/80 p-gutter-lg flex flex-col items-center text-center gap-gutter-sm">
              <div className="text-4xl sm:text-5xl leading-none select-none" aria-hidden="true">
                {currentItem.emojis}
              </div>

              <p className="font-tamil text-[17px] sm:text-[20px] font-bold text-on-surface leading-relaxed max-w-2xl text-pretty">
                {currentItem.prompt}
              </p>

              {isHintRevealed && (
                <div className="mt-1 inline-flex items-center gap-1.5 px-gutter-md py-1 rounded-full bg-secondary-container text-on-secondary-container font-tamil text-[13px] font-bold">
                  <span>குறிப்பு: {currentItem.hint}</span>
                </div>
              )}
            </div>

            {/* 2x2 Grid of Shuffled Answer Choices */}
            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-gutter-sm sm:gap-gutter-md">
              {currentOptions.map((option, idx) => {
                const isAnswer = option === currentItem.answer;
                const isJustCorrect = isCurrentSolved && isAnswer;
                const isWrong = wrongOption === option;

                let btnClasses =
                  'bg-white border-outline-variant text-on-surface hover:border-deep-emerald-teal hover:bg-primary-container/25 cursor-pointer active:translate-y-0.5';
                if (isJustCorrect) {
                  btnClasses =
                    'bg-[#0D9488] border-[#006A61] text-white shadow-[0_4px_12px_-2px_rgba(13,148,136,0.3)] cursor-default';
                } else if (isWrong) {
                  btnClasses =
                    'bg-[#FEE2E2] border-[#BA1A1A] text-[#BA1A1A] animate-shake cursor-pointer';
                }

                return (
                  <button
                    key={`${currentItem.id}-opt-${idx}`}
                    type="button"
                    disabled={isCurrentSolved}
                    onClick={() => handleSelectOption(option)}
                    className={`w-full min-h-[52px] rounded-xl border-2 border-b-4 px-gutter-md py-gutter-sm font-tamil text-[15px] sm:text-[17px] font-bold flex items-center justify-between gap-2 transition-all ${btnClasses}`}
                  >
                    <span className="text-left leading-snug">{option}</span>
                    {isJustCorrect && (
                      <span className="material-symbols-outlined text-[22px] text-white shrink-0" aria-hidden="true">
                        check_circle
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Feedback Banner */}
            <p
              role="status"
              aria-live="polite"
              className={`text-center font-tamil text-[15px] font-bold min-h-[24px] ${
                wrongOption ? 'text-[#BA1A1A]' : 'text-primary'
              }`}
            >
              {feedback}
            </p>
          </article>
        )
      )}
    </section>
  );
}
