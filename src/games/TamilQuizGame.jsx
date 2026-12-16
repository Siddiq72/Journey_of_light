import { useMemo, useState } from 'react';
import { useAppState } from '../context/AppContext';
import { TAMIL_QUIZ_CATEGORIES, TAMIL_QUIZ_QUESTIONS } from '../data/tamilQuizData';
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

function buildRoundQuestions(categoryId) {
  let selected;
  if (categoryId === 'mixed') {
    selected = TAMIL_QUIZ_CATEGORIES.map((cat) => {
      const catQuestions = TAMIL_QUIZ_QUESTIONS.filter((q) => q.categoryId === cat.id);
      const randomIndex = Math.floor(Math.random() * catQuestions.length);
      return catQuestions[randomIndex];
    });
    selected = shuffleArray(selected);
  } else {
    selected = TAMIL_QUIZ_QUESTIONS.filter((q) => q.categoryId === categoryId);
  }

  return selected.map((q) => ({
    ...q,
    shuffledOptions: shuffleArray(q.options),
  }));
}

export function TamilQuizThumbnail() {
  return (
    <svg
      viewBox="0 0 320 240"
      className="w-full h-full block bg-surface-container-low"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="quiz-thumb-glow" cx="50%" cy="48%" r="52%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.65" />
          <stop offset="55%" stopColor="#0D9488" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#FFFDF7" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="quiz-thumb-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="320" height="240" fill="#FFFDF7" />
      <circle cx="160" cy="116" r="106" fill="url(#quiz-thumb-glow)" />

      {/* Subtle geometric 8-point frame */}
      <g transform="translate(160, 118)" opacity="0.16">
        <rect x="-66" y="-66" width="132" height="132" rx="8" fill="none" stroke="#0D9488" strokeWidth="1.5" />
        <rect
          x="-66"
          y="-66"
          width="132"
          height="132"
          rx="8"
          fill="none"
          stroke="#0D9488"
          strokeWidth="1.5"
          transform="rotate(45)"
        />
      </g>

      {/* Open book / knowledge tablet */}
      <g transform="translate(160, 128)">
        <path
          d="M -68 -24 C -44 -34, -18 -30, 0 -18 C 18 -30, 44 -34, 68 -24 L 68 38 C 44 28, 18 32, 0 42 C -18 32, -44 28, -68 38 Z"
          fill="#0D9488"
          stroke="#006A61"
          strokeWidth="2"
        />
        <path
          d="M -60 -18 C -40 -26, -18 -22, 0 -11 L 0 34 C -18 24, -40 20, -60 28 Z"
          fill="#FFFDF7"
        />
        <path
          d="M 60 -18 C 40 -26, 18 -22, 0 -11 L 0 34 C 18 24, 40 20, 60 28 Z"
          fill="#FEFCF6"
        />
        <line x1="-46" y1="-6" x2="-12" y2="1" stroke="#0D9488" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="-46" y1="6" x2="-14" y2="12" stroke="#0D9488" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="12" y1="1" x2="46" y2="-6" stroke="#0D9488" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="14" y1="12" x2="46" y2="6" stroke="#0D9488" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Golden Crescent & Star Question Medallion */}
      <g transform="translate(160, 74)">
        <circle cx="0" cy="0" r="28" fill="url(#quiz-thumb-gold)" stroke="#FFFDF7" strokeWidth="3" />
        <text
          x="0"
          y="9"
          textAnchor="middle"
          fill="#2A1700"
          style={{ fontFamily: '"Nunito", sans-serif', fontSize: '28px', fontWeight: 800 }}
        >
          ?
        </text>
      </g>

      {/* Twinkling stars */}
      <path d="M 74 56 L 76.5 63 L 83.5 65.5 L 76.5 68 L 74 75 L 71.5 68 L 64.5 65.5 L 71.5 63 Z" fill="#F59E0B" />
      <path d="M 246 56 L 248.5 63 L 255.5 65.5 L 248.5 68 L 246 75 L 243.5 68 L 236.5 65.5 L 243.5 63 Z" fill="#0D9488" />
    </svg>
  );
}

export default function TamilQuizGame({ onRoundComplete, onResetModal }) {
  const { addStars } = useAppState();
  const { playSfx } = useAudio();

  const [screen, setScreen] = useState('categories'); // 'categories' | 'playing' | 'summary'
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [roundQuestions, setRoundQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);

  const categoryMap = useMemo(() => {
    const map = {};
    TAMIL_QUIZ_CATEGORIES.forEach((cat) => {
      map[cat.id] = cat;
    });
    return map;
  }, []);

  const startRound = (categoryId) => {
    playSfx('tap');
    onResetModal?.();
    setSelectedCategoryId(categoryId);
    setRoundQuestions(buildRoundQuestions(categoryId));
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setScreen('playing');
  };

  const handleChooseCategories = () => {
    playSfx('tap');
    onResetModal?.();
    setScreen('categories');
    setSelectedCategoryId(null);
    setRoundQuestions([]);
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
  };

  const currentQuestion = roundQuestions[currentIndex];
  const hasAnswered = selectedOption !== null;
  const isCorrectSelection = hasAnswered && selectedOption === currentQuestion?.correctAnswer;
  const isLastQuestion = currentIndex === roundQuestions.length - 1;

  const handleSelectOption = (option) => {
    if (hasAnswered || !currentQuestion) return;
    setSelectedOption(option);

    if (option === currentQuestion.correctAnswer) {
      setScore((prev) => prev + 1);
      playSfx('correct');
    } else {
      playSfx('wrong');
    }
  };

  const handleNextQuestion = () => {
    if (!hasAnswered) return;

    if (!isLastQuestion) {
      playSfx('tap');
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      return;
    }

    // Round completed: award 1 Star per correct answer and trigger GameWrapper reward modal
    const earnedStars = score;
    if (earnedStars > 0) {
      addStars(earnedStars);
      playSfx('star');
    } else {
      playSfx('tap');
    }

    setScreen('summary');

    onRoundComplete?.({
      earnedStars,
      totalQuestions: roundQuestions.length,
      rewardTitle: 'மாஷா அல்லாஹ்!',
      rewardSubtitle: `வாழ்த்துகள்! நீங்கள் ${earnedStars} நட்சத்திரங்கள் பெற்றுள்ளீர்கள்`,
      playAgainLabel: 'மீண்டும் விளையாடு',
      secondaryActionLabel: 'பிரிவுகளைத் தேர்ந்தெடு',
      onPlayAgain: () => startRound(selectedCategoryId),
      onSecondaryAction: handleChooseCategories,
    });
  };

  // Screen 1: Category Selection (Tamil)
  if (screen === 'categories') {
    return (
      <section lang="ta" className="w-full max-w-5xl flex flex-col gap-gutter-lg font-['Noto_Sans_Tamil']">
        {/* Title Card */}
        <div className="w-full rounded-xl bg-primary text-on-primary px-gutter-xl py-gutter-lg shadow-[0_12px_32px_-8px_rgba(13,148,136,0.28)] flex flex-col gap-gutter-xs">
          <h2 className="font-tamil text-[24px] sm:text-[28px] font-bold leading-snug">
            புதிர் கேள்வி - பதில் தொகுப்பு
          </h2>
          <p className="font-tamil text-body-md text-primary-container">
            விளையாட விரும்பும் இஸ்லாமியப் பிரிவைத் தேர்ந்தெடுக்கவும் (ஒவ்வொரு சரியான விடைக்கும் 1 நட்சத்திரம்!)
          </p>
        </div>

        {/* Highlighted Golden Mixed Challenge Card */}
        <button
          type="button"
          onClick={() => startRound('mixed')}
          className="w-full text-left rounded-xl bg-secondary-container border-2 border-warm-gold border-b-4 border-b-[#CA8100] px-gutter-xl py-gutter-lg shadow-[0_12px_32px_-8px_rgba(245,158,11,0.24)] hover:brightness-[1.02] active:translate-y-0.5 transition-transform duration-state-change cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30"
        >
          <div className="flex items-center gap-gutter-md">
            <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-secondary text-on-secondary shadow-[0_4px_0_#CA8100] shrink-0">
              <span
                className="material-symbols-outlined text-[28px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                star
              </span>
            </span>
            <div className="flex flex-col gap-1">
              <span className="font-tamil text-[20px] sm:text-[22px] font-bold text-on-secondary-container">
                அனைத்துப் பிரிவுகள் (8 கேள்விகள்)
              </span>
              <span className="font-tamil text-body-md text-on-secondary-container/80">
                எல்லா 8 பிரிவுகளிலிருந்தும் கலந்த சிறப்புப் போட்டி
              </span>
            </div>
          </div>

          <span className="inline-flex items-center gap-gutter-xs bg-secondary text-on-secondary font-tamil text-label-sm font-bold px-gutter-lg py-gutter-sm rounded-full shadow-[0_4px_0_#CA8100] shrink-0">
            <span>தொடங்குக</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </span>
        </button>

        {/* 8 Tamil Category Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          {TAMIL_QUIZ_CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => startRound(category.id)}
              className="group text-left bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 hover:border-deep-emerald-teal rounded-xl p-gutter-lg shadow-[0_12px_32px_-8px_rgba(13,148,136,0.12)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-state-change cursor-pointer flex flex-col justify-between gap-gutter-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30"
            >
              <div className="flex items-center justify-between w-full">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary-container text-primary font-label font-extrabold text-[15px]">
                  {category.number}
                </span>
                <span className="material-symbols-outlined text-[24px] text-deep-emerald-teal group-hover:scale-110 transition-transform" aria-hidden="true">
                  {category.icon}
                </span>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-tamil text-[18px] font-bold text-on-surface leading-snug">
                  {category.title}
                </h3>
              </div>

              <div className="flex items-center justify-between pt-gutter-xs">
                <span className="inline-flex items-center px-gutter-sm py-1 rounded-full bg-surface-container-high text-on-surface-variant font-tamil text-label-sm border border-outline-variant">
                  4 கேள்விகள்
                </span>
                <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
                  play_circle
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    );
  }

  // Screen 3: Round Completion & Star Summary (Tamil)
  if (screen === 'summary') {
    const total = roundQuestions.length;
    return (
      <section lang="ta" className="w-full max-w-xl flex flex-col items-center font-['Noto_Sans_Tamil']">
        <article className="w-full bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl px-gutter-xl py-section shadow-[0_12px_32px_-8px_rgba(13,148,136,0.12)] flex flex-col items-center text-center gap-gutter-lg">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-secondary text-on-secondary shadow-[0_5px_0_#CA8100]">
            <span
              className="material-symbols-outlined text-[42px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              star
            </span>
          </div>

          <div className="flex flex-col items-center gap-gutter-sm">
            <h2 className="font-tamil text-[28px] font-bold text-on-surface">
              மாஷா அல்லாஹ்!
            </h2>
            <p className="font-tamil text-[18px] font-semibold text-primary text-balance">
              வாழ்த்துகள்! நீங்கள் {score} நட்சத்திரங்கள் பெற்றுள்ளீர்கள்
            </p>
            <p className="font-tamil text-body-md text-on-surface-variant">
              சரியான விடைகள்: {score} / {total}
            </p>
          </div>

          <div className="w-full flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-sm">
            <button
              type="button"
              onClick={() => startRound(selectedCategoryId)}
              className="inline-flex items-center justify-center gap-gutter-xs bg-secondary text-on-secondary font-tamil text-[16px] font-bold px-gutter-xl py-gutter-md rounded-full shadow-[0_5px_0_#CA8100] hover:brightness-105 active:translate-y-0.5 transition-transform duration-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                replay
              </span>
              <span>மீண்டும் விளையாடு</span>
            </button>

            <button
              type="button"
              onClick={handleChooseCategories}
              className="inline-flex items-center justify-center gap-gutter-xs bg-surface-container-high hover:bg-primary-container/50 text-on-surface-variant font-tamil text-[16px] font-bold px-gutter-xl py-gutter-md rounded-full border border-outline-variant transition-colors duration-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                grid_view
              </span>
              <span>பிரிவுகளைத் தேர்ந்தெடு</span>
            </button>
          </div>
        </article>
      </section>
    );
  }

  // Screen 2: Active Quiz Round (Tamil)
  const activeCategoryTitle =
    selectedCategoryId === 'mixed'
      ? 'அனைத்துப் பிரிவுகள்'
      : categoryMap[currentQuestion?.categoryId]?.title || '';
  const progressPercent = roundQuestions.length
    ? Math.round(((currentIndex + 1) / roundQuestions.length) * 100)
    : 0;

  return (
    <section lang="ta" className="w-full max-w-3xl flex flex-col gap-gutter-lg font-['Noto_Sans_Tamil']">
      {/* Top Status & Progress Bar */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <button
          type="button"
          onClick={handleChooseCategories}
          className="inline-flex items-center gap-gutter-xs bg-surface-container-high hover:bg-primary-container/50 text-on-surface-variant font-tamil text-label-sm px-gutter-md py-gutter-sm rounded-full border border-outline-variant transition-colors duration-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            grid_view
          </span>
          <span>பிரிவுகள்</span>
        </button>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="inline-flex items-center px-gutter-md py-1.5 rounded-full bg-primary-container text-on-primary-container font-tamil text-label-sm font-bold">
            {activeCategoryTitle}
          </span>

          <span className="inline-flex items-center px-gutter-md py-1.5 rounded-full bg-surface-container border border-outline-variant text-on-surface font-tamil text-label-sm font-bold tabular-nums">
            கேள்வி {currentIndex + 1} / {roundQuestions.length}
          </span>

          <span className="inline-flex items-center gap-1 px-gutter-md py-1.5 rounded-full bg-secondary text-on-secondary font-tamil text-label-sm font-bold shadow-[0_3px_0_#CA8100] tabular-nums">
            <span
              className="material-symbols-outlined text-[16px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              star
            </span>
            <span>மதிப்பெண்: {score}</span>
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-3 rounded-full bg-surface-container-high overflow-hidden border border-outline-variant/60">
        <div
          className="h-full rounded-full bg-deep-emerald-teal transition-all duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Question Card */}
      {currentQuestion && (
        <article className="w-full bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl p-gutter-lg sm:p-gutter-xl shadow-[0_12px_32px_-8px_rgba(13,148,136,0.12)] flex flex-col gap-gutter-lg">
          <h2 className="font-tamil text-[20px] sm:text-[24px] font-bold text-on-surface leading-relaxed text-pretty">
            {currentQuestion.question}
          </h2>

          {/* 4 Multiple-Choice Answer Buttons */}
          <div className="flex flex-col gap-gutter-md">
            {currentQuestion.shuffledOptions.map((option, idx) => {
              const isSelected = selectedOption === option;
              const isCorrectOption = option === currentQuestion.correctAnswer;

              let buttonClasses =
                'bg-surface-container hover:border-deep-emerald-teal hover:bg-primary-container/25 text-on-surface border-outline-variant border-b-4';
              let badgeClasses = 'bg-surface-container-high text-on-surface-variant border-outline-variant';

              if (hasAnswered) {
                if (isCorrectOption) {
                  buttonClasses =
                    'bg-[#0D9488] text-white border-[#006A61] border-b-4 shadow-[0_4px_12px_-2px_rgba(13,148,136,0.3)]';
                  badgeClasses = 'bg-white/20 text-white border-white/30';
                } else if (isSelected && !isCorrectOption) {
                  buttonClasses = 'bg-[#FEE2E2] text-[#BA1A1A] border-[#BA1A1A] border-b-4';
                  badgeClasses = 'bg-[#BA1A1A] text-white border-[#BA1A1A]';
                } else {
                  buttonClasses = 'bg-surface-container-low text-on-surface-variant/65 border-outline-variant/70';
                  badgeClasses = 'bg-surface-container-high text-on-surface-variant/60 border-outline-variant/70';
                }
              }

              return (
                <button
                  key={`${currentQuestion.id}-${idx}`}
                  type="button"
                  disabled={hasAnswered}
                  onClick={() => handleSelectOption(option)}
                  className={`w-full min-h-[56px] text-left rounded-xl border px-gutter-md py-gutter-sm sm:px-gutter-lg sm:py-gutter-md transition-all duration-state-change flex items-center justify-between gap-gutter-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 ${
                    hasAnswered ? 'cursor-default' : 'cursor-pointer active:translate-y-0.5'
                  } ${buttonClasses}`}
                >
                  <div className="flex items-center gap-gutter-md">
                    <span
                      className={`inline-flex items-center justify-center w-8 h-8 rounded-full border font-tamil font-bold text-[14px] shrink-0 ${badgeClasses}`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="font-tamil text-[16px] sm:text-[18px] font-medium leading-relaxed">
                      {option}
                    </span>
                  </div>

                  {hasAnswered && isCorrectOption && (
                    <span className="material-symbols-outlined text-[24px] text-white shrink-0" aria-hidden="true">
                      check_circle
                    </span>
                  )}
                  {hasAnswered && isSelected && !isCorrectOption && (
                    <span className="material-symbols-outlined text-[24px] text-[#BA1A1A] shrink-0" aria-hidden="true">
                      cancel
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Feedback & Next Question Button */}
          {hasAnswered && (
            <div className="pt-gutter-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md border-t border-outline-variant/60">
              <p
                role="status"
                aria-live="polite"
                className={`font-tamil text-[16px] font-bold ${
                  isCorrectSelection ? 'text-deep-emerald-teal' : 'text-[#BA1A1A]'
                }`}
              >
                {isCorrectSelection
                  ? 'சரியான விடை! அருமை! (+1 நட்சத்திரம்)'
                  : 'தவறான விடை — சரியான விடை பச்சை நிறத்தில் காட்டப்பட்டுள்ளது.'}
              </p>

              <button
                type="button"
                onClick={handleNextQuestion}
                className="ml-auto inline-flex items-center justify-center gap-gutter-xs bg-secondary text-on-secondary font-tamil text-[16px] font-bold px-gutter-xl py-gutter-sm rounded-full shadow-[0_5px_0_#CA8100] hover:brightness-105 active:translate-y-0.5 transition-transform duration-state-change cursor-pointer shrink-0"
              >
                <span>{isLastQuestion ? 'முடிவுகளைக் காண்க →' : 'அடுத்த கேள்வி →'}</span>
              </button>
            </div>
          )}
        </article>
      )}
    </section>
  );
}
