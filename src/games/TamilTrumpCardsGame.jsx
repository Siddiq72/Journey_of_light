import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppState } from '../context/AppContext';
import { TAMIL_TRUMP_DECKS } from '../data/tamilTrumpCardsData';
import { useAudio } from '../hooks/useAudio';

const THEME_CLASSES = {
  emerald: {
    archBg: 'from-[#006A61] to-[#0D9488]',
    border: 'border-[#0D9488]/40',
    accentText: 'text-[#006A61]',
  },
  teal: {
    archBg: 'from-[#0F766E] to-[#14B8A6]',
    border: 'border-[#14B8A6]/40',
    accentText: 'text-[#0F766E]',
  },
  amber: {
    archBg: 'from-[#B45309] to-[#F59E0B]',
    border: 'border-[#F59E0B]/50',
    accentText: 'text-[#92400E]',
  },
  purple: {
    archBg: 'from-[#6D28D9] to-[#8B5CF6]',
    border: 'border-[#8B5CF6]/40',
    accentText: 'text-[#5B21B6]',
  },
  cyan: {
    archBg: 'from-[#0E7490] to-[#06B6D4]',
    border: 'border-[#06B6D4]/40',
    accentText: 'text-[#155E75]',
  },
  slate: {
    archBg: 'from-[#1E293B] to-[#475569]',
    border: 'border-[#475569]/40',
    accentText: 'text-[#1E293B]',
  },
};

function shuffleCards(cards) {
  const copy = [...cards];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function dealDeck(deck) {
  const shuffled = shuffleCards(deck.cards);
  const playerCount = Math.ceil(shuffled.length / 2);
  return {
    playerDeck: shuffled.slice(0, playerCount),
    opponentDeck: shuffled.slice(playerCount),
  };
}

function CardArtwork({ type }) {
  switch (type) {
    case 'rehal':
      return (
        <svg viewBox="0 0 80 64" className="w-20 h-16" aria-hidden="true">
          <path
            d="M16 20C25 15 33 17 40 22C47 17 55 15 64 20V38C55 33 47 35 40 40C33 35 25 33 16 38V20Z"
            fill="#FFFDF7"
            stroke="#F59E0B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <line x1="40" y1="22" x2="40" y2="40" stroke="#0D9488" strokeWidth="1.5" />
          <line x1="22" y1="25" x2="35" y2="27" stroke="#0D9488" strokeOpacity="0.4" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="22" y1="30" x2="34" y2="32" stroke="#0D9488" strokeOpacity="0.4" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="45" y1="27" x2="58" y2="25" stroke="#0D9488" strokeOpacity="0.4" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="46" y1="32" x2="58" y2="30" stroke="#0D9488" strokeOpacity="0.4" strokeWidth="1.6" strokeLinecap="round" />
          {/* Rehal stand */}
          <path d="M26 40L48 56M54 40L32 56" stroke="#FDE68A" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'kaaba':
      return (
        <svg viewBox="0 0 80 64" className="w-20 h-16" aria-hidden="true">
          <polygon points="22,20 40,25 40,54 22,49" fill="#1E293B" />
          <polygon points="40,25 58,20 58,49 40,54" fill="#0F172A" />
          <polygon points="22,20 40,15 58,20 40,25" fill="#334155" />
          <polygon points="22,29 40,34 40,39 22,34" fill="#F59E0B" />
          <polygon points="40,34 58,29 58,34 40,39" fill="#D97706" />
          <rect x="30" y="38" width="6" height="10" rx="1" fill="#FDE68A" />
        </svg>
      );
    case 'ark':
      return (
        <svg viewBox="0 0 80 64" className="w-20 h-16" aria-hidden="true">
          <rect x="26" y="18" width="28" height="14" rx="2.5" fill="#FDE68A" stroke="#92400E" strokeWidth="1.5" />
          <polygon points="12,32 68,32 58,46 22,46" fill="#B45309" stroke="#FDE68A" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M10 51C18 47 26 55 34 51C42 47 50 55 58 51C64 48 68 52 72 50" fill="none" stroke="#B3FFF3" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'staff':
      return (
        <svg viewBox="0 0 80 64" className="w-20 h-16" aria-hidden="true">
          <path
            d="M32 54L44 18C46 11 54 9 58 14C60.5 17 59 22 54 22"
            fill="none"
            stroke="#FDE68A"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path d="M24 18L26.5 24L32.5 26.5L26.5 29L24 35L21.5 29L15.5 26.5L21.5 24Z" fill="#F59E0B" />
          <circle cx="58" cy="36" r="3" fill="#B3FFF3" />
        </svg>
      );
    case 'masjid':
      return (
        <svg viewBox="0 0 80 64" className="w-20 h-16" aria-hidden="true">
          <path d="M26 32C26 21 33 14 40 12C47 14 54 21 54 32Z" fill="#FDE68A" />
          <path d="M40 6L41.2 9.2L44.4 10.4L41.2 11.6L40 14.8L38.8 11.6L35.6 10.4L38.8 9.2Z" fill="#FFFDF7" />
          <rect x="20" y="32" width="40" height="22" rx="2" fill="#FFFDF7" />
          <path d="M35 54V42C35 39 37.5 37 40 37C42.5 37 45 39 45 42V54Z" fill="#0D9488" />
          <rect x="13" y="24" width="6" height="30" rx="1.5" fill="#FDE68A" />
          <rect x="61" y="24" width="6" height="30" rx="1.5" fill="#FDE68A" />
        </svg>
      );
    case 'heart-quran':
      return (
        <svg viewBox="0 0 80 64" className="w-20 h-16" aria-hidden="true">
          <path
            d="M40 50C40 50 18 37 18 23C18 16 23.5 11 30 11C34.5 11 38.2 13.5 40 17C41.8 13.5 45.5 11 50 11C56.5 11 62 16 62 23C62 37 40 50 40 50Z"
            fill="#FDE68A"
            stroke="#FFFDF7"
            strokeWidth="2"
          />
          <path d="M28 24C32 22 36 23 40 26C44 23 48 22 52 24V35C48 33 44 34 40 37C36 34 32 33 28 35V24Z" fill="#0D9488" />
        </svg>
      );
    case 'shield-quran':
      return (
        <svg viewBox="0 0 80 64" className="w-20 h-16" aria-hidden="true">
          <path
            d="M40 10L60 18V32C60 44 51 52 40 56C29 52 20 44 20 32V18L40 10Z"
            fill="#FFFDF7"
            stroke="#FDE68A"
            strokeWidth="2.5"
          />
          <path d="M40 21L43 29L51 32L43 35L40 43L37 35L29 32L37 29Z" fill="#F59E0B" />
        </svg>
      );
    case 'scroll':
    default:
      return (
        <svg viewBox="0 0 80 64" className="w-20 h-16" aria-hidden="true">
          <rect x="22" y="14" width="36" height="36" rx="4" fill="#FFFDF7" stroke="#FDE68A" strokeWidth="2.2" />
          <line x1="29" y1="24" x2="51" y2="24" stroke="#0D9488" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="29" y1="32" x2="51" y2="32" stroke="#0D9488" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="29" y1="40" x2="43" y2="40" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="54" cy="44" r="7" fill="#F59E0B" stroke="#FFFDF7" strokeWidth="1.5" />
        </svg>
      );
  }
}

export function TrumpCardsThumbnail() {
  return (
    <svg
      viewBox="0 0 320 240"
      className="w-full h-full block bg-surface-container-low"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="trump-thumb-glow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.7" />
          <stop offset="55%" stopColor="#0D9488" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#FFFDF7" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="320" height="240" fill="#FFFDF7" />
      <circle cx="160" cy="120" r="108" fill="url(#trump-thumb-glow)" />

      {/* Back Card (Rotated Left) */}
      <g transform="translate(118, 124) rotate(-10)">
        <rect x="-46" y="-66" width="92" height="132" rx="14" fill="#006A61" stroke="#F59E0B" strokeWidth="3" />
        <rect x="-34" y="-52" width="68" height="104" rx="8" fill="none" stroke="#B3FFF3" strokeOpacity="0.45" strokeWidth="1.5" />
        <circle cx="0" cy="0" r="16" fill="#F59E0B" />
      </g>

      {/* Front Ornate Trump Card */}
      <g transform="translate(186, 118) rotate(6)">
        <rect x="-50" y="-70" width="100" height="140" rx="16" fill="#FFFFFF" stroke="#0D9488" strokeWidth="3" />
        <path d="M -42 -18 L -42 -42 C -42 -56, -20 -62, 0 -64 C 20 -62, 42 -56, 42 -42 L 42 -18 Z" fill="#0D9488" />
        <circle cx="0" cy="-38" r="14" fill="#FDE68A" />
        <rect x="-36" y="-4" width="72" height="16" rx="6" fill="#FFEEDE" stroke="#F59E0B" strokeWidth="1.5" />
        <rect x="-36" y="20" width="72" height="16" rx="6" fill="#F2F1EB" />
        <rect x="-36" y="42" width="72" height="16" rx="6" fill="#F2F1EB" />
      </g>

      {/* Twinkling Star */}
      <path d="M 64 56 L 66.5 63 L 73.5 65.5 L 66.5 68 L 64 75 L 61.5 68 L 54.5 65.5 L 61.5 63 Z" fill="#F59E0B" />
    </svg>
  );
}

function OrnateCard({
  card,
  statsMeta,
  ownerLabel,
  isHidden,
  interactive,
  selectedStatKey,
  winnerStatKey,
  didWinStat,
  onSelectStat,
}) {
  const theme = THEME_CLASSES[card.theme] || THEME_CLASSES.emerald;

  if (isHidden) {
    return (
      <article className="w-full min-h-[380px] rounded-xl bg-primary border-2 border-warm-gold/70 border-b-4 border-b-[#004D45] p-gutter-lg shadow-[0_14px_32px_-8px_rgba(13,148,136,0.28)] flex flex-col items-center justify-between text-center">
        <span className="inline-flex items-center px-gutter-md py-1 rounded-full bg-white/15 text-on-primary font-tamil text-label-sm font-bold">
          {ownerLabel}
        </span>

        <div className="relative flex flex-col items-center justify-center gap-gutter-md my-auto py-gutter-lg">
          <svg viewBox="0 0 120 120" className="w-28 h-28 text-warm-gold" fill="none" aria-hidden="true">
            <rect x="26" y="26" width="68" height="68" rx="6" stroke="currentColor" strokeWidth="2.5" />
            <rect
              x="26"
              y="26"
              width="68"
              height="68"
              rx="6"
              stroke="#B3FFF3"
              strokeWidth="2"
              transform="rotate(45 60 60)"
            />
            <circle cx="60" cy="60" r="20" fill="#F59E0B" fillOpacity="0.2" stroke="#FDE68A" strokeWidth="2" />
            <text
              x="60"
              y="68"
              textAnchor="middle"
              fill="#FDE68A"
              style={{ fontFamily: '"Nunito", sans-serif', fontSize: '26px', fontWeight: 800 }}
            >
              ?
            </text>
          </svg>
          <p className="font-tamil text-[15px] font-bold text-primary-container">
            நீங்கள் பண்பைத் தேர்ந்தெடுத்தவுடன் அட்டை திறக்கும்
          </p>
        </div>

        <span className="font-tamil text-[12px] text-primary-container/80">
          இஸ்லாமிய டிரம்ப் கார்டு
        </span>
      </article>
    );
  }

  return (
    <article
      className={`w-full rounded-xl bg-surface-container border-2 ${theme.border} border-b-4 rounded-xl overflow-hidden shadow-[0_14px_32px_-8px_rgba(13,148,136,0.16)] flex flex-col`}
    >
      {/* Pointed Islamic Arch Header */}
      <div className={`relative bg-gradient-to-br ${theme.archBg} text-white px-gutter-md pt-gutter-md pb-gutter-lg flex flex-col items-center text-center gap-gutter-xs`}>
        <div className="w-full flex items-center justify-between gap-2">
          <span className="inline-flex items-center px-gutter-sm py-0.5 rounded-full bg-white/20 text-white font-tamil text-[12px] font-bold">
            {ownerLabel}
          </span>
          <span className="inline-flex items-center px-gutter-sm py-0.5 rounded-full bg-secondary text-on-secondary font-tamil text-[11px] font-bold shadow-[0_2px_0_#CA8100]">
            {card.badge}
          </span>
        </div>

        {/* Pointed Arch Frame around SVG Artwork */}
        <div className="mt-1 px-gutter-lg py-gutter-sm rounded-t-[48px] rounded-b-lg bg-white/15 border border-white/30 flex items-center justify-center">
          <CardArtwork type={card.artwork} />
        </div>

        <h3 className="font-tamil text-[19px] sm:text-[21px] font-bold leading-snug pt-1">
          {card.tamilName}
        </h3>
        <p className="font-label text-[12px] text-white/85 font-semibold">
          {card.englishName}
        </p>
      </div>

      {/* Card Body: Note + Comparable Numeric Stat Rows */}
      <div className="p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-sm bg-surface-container">
        {card.note && (
          <p className={`text-center font-tamil text-[13px] font-bold ${theme.accentText} bg-surface-container-low rounded-lg py-1.5 px-gutter-sm border border-outline-variant/60`}>
            {card.note}
          </p>
        )}

        <div className="flex flex-col gap-gutter-xs pt-1">
          {statsMeta.map((stat) => {
            const value = card.stats[stat.key];
            const isChosen = selectedStatKey === stat.key;
            const isWinningStat = winnerStatKey === stat.key && didWinStat === true;
            const isLosingStat = winnerStatKey === stat.key && didWinStat === false;

            let rowClasses =
              'bg-surface-container-low border-outline-variant text-on-surface';
            if (isWinningStat) {
              rowClasses = 'bg-[#0D9488] border-[#006A61] text-white shadow-[0_3px_0_#005049]';
            } else if (isLosingStat) {
              rowClasses = 'bg-[#FEE2E2] border-[#BA1A1A] text-[#BA1A1A]';
            } else if (isChosen) {
              rowClasses = 'bg-secondary-container border-[#F59E0B] text-on-secondary-container';
            } else if (interactive) {
              rowClasses =
                'bg-surface-container-low border-outline-variant hover:border-[#F59E0B] hover:bg-secondary-container/40 text-on-surface cursor-pointer';
            }

            return (
              <button
                key={stat.key}
                type="button"
                disabled={!interactive}
                onClick={() => interactive && onSelectStat?.(stat.key)}
                className={`w-full min-h-[48px] rounded-lg border px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm transition-all duration-state-change focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 ${
                  interactive ? 'cursor-pointer active:scale-[0.99]' : 'cursor-default'
                } ${rowClasses}`}
              >
                <span className="font-tamil text-[14px] sm:text-[15px] font-bold text-left">
                  {stat.label}
                </span>
                <span className="font-label text-[18px] font-extrabold tabular-nums shrink-0">
                  {value}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </article>
  );
}

export default function TamilTrumpCardsGame({ onRoundComplete, onResetModal }) {
  const { addStars } = useAppState();
  const { playSfx } = useAudio();

  const [activeDeckId, setActiveDeckId] = useState(TAMIL_TRUMP_DECKS[0].id);
  const activeDeck = TAMIL_TRUMP_DECKS.find((d) => d.id === activeDeckId) || TAMIL_TRUMP_DECKS[0];

  const [playerDeck, setPlayerDeck] = useState(() => dealDeck(TAMIL_TRUMP_DECKS[0]).playerDeck);
  const [opponentDeck, setOpponentDeck] = useState(() => dealDeck(TAMIL_TRUMP_DECKS[0]).opponentDeck);
  const [turn, setTurn] = useState('player'); // 'player' | 'ai'
  const [roundState, setRoundState] = useState('choosing'); // 'choosing' | 'revealed' | 'finished'
  const [selectedStatKey, setSelectedStatKey] = useState(null);
  const [roundWinner, setRoundWinner] = useState(null); // 'player' | 'ai' | 'tie'
  const [matchWinner, setMatchWinner] = useState(null); // 'player' | 'ai' | null

  const aiTimerRef = useRef(null);

  const clearAiTimer = useCallback(() => {
    if (aiTimerRef.current) {
      clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearAiTimer();
  }, [clearAiTimer]);

  const startNewGame = useCallback(
    (deckId) => {
      clearAiTimer();
      onResetModal?.();
      const targetDeck = TAMIL_TRUMP_DECKS.find((d) => d.id === deckId) || TAMIL_TRUMP_DECKS[0];
      const dealt = dealDeck(targetDeck);
      setActiveDeckId(targetDeck.id);
      setPlayerDeck(dealt.playerDeck);
      setOpponentDeck(dealt.opponentDeck);
      setTurn('player');
      setRoundState('choosing');
      setSelectedStatKey(null);
      setRoundWinner(null);
      setMatchWinner(null);
    },
    [clearAiTimer, onResetModal]
  );

  const playerTopCard = playerDeck[0];
  const opponentTopCard = opponentDeck[0];

  const resolveStatComparison = useCallback(
    (statKey) => {
      if (!playerTopCard || !opponentTopCard || roundState !== 'choosing') return;

      const playerVal = playerTopCard.stats[statKey];
      const opponentVal = opponentTopCard.stats[statKey];

      let winner = 'tie';
      if (playerVal > opponentVal) {
        winner = 'player';
        playSfx('correct');
      } else if (opponentVal > playerVal) {
        winner = 'ai';
        playSfx('wrong');
      } else {
        playSfx('tap');
      }

      setSelectedStatKey(statKey);
      setRoundWinner(winner);
      setRoundState('revealed');
    },
    [opponentTopCard, playerTopCard, playSfx, roundState]
  );

  // AI turn trigger
  useEffect(() => {
    if (turn !== 'ai' || roundState !== 'choosing' || !opponentTopCard || !playerTopCard) {
      return undefined;
    }

    aiTimerRef.current = setTimeout(() => {
      // Pick the AI card's highest normalized stat within this deck
      let bestKey = activeDeck.stats[0].key;
      let bestScore = -1;
      activeDeck.stats.forEach((stat) => {
        const maxVal = Math.max(...activeDeck.cards.map((c) => c.stats[stat.key]));
        const norm = maxVal > 0 ? opponentTopCard.stats[stat.key] / maxVal : 0;
        if (norm > bestScore) {
          bestScore = norm;
          bestKey = stat.key;
        }
      });
      resolveStatComparison(bestKey);
    }, 900);

    return () => clearAiTimer();
  }, [activeDeck, clearAiTimer, opponentTopCard, playerTopCard, resolveStatComparison, roundState, turn]);

  const handleNextRound = () => {
    if (roundState !== 'revealed' || !playerTopCard || !opponentTopCard) return;
    playSfx('tap');

    const remainingPlayer = playerDeck.slice(1);
    const remainingOpponent = opponentDeck.slice(1);

    let nextPlayer = remainingPlayer;
    let nextOpponent = remainingOpponent;
    let nextTurn = turn;

    if (roundWinner === 'player') {
      nextPlayer = [...remainingPlayer, playerTopCard, opponentTopCard];
      nextTurn = 'player';
    } else if (roundWinner === 'ai') {
      nextOpponent = [...remainingOpponent, opponentTopCard, playerTopCard];
      nextTurn = 'ai';
    } else {
      nextPlayer = [...remainingPlayer, playerTopCard];
      nextOpponent = [...remainingOpponent, opponentTopCard];
    }

    setPlayerDeck(nextPlayer);
    setOpponentDeck(nextOpponent);
    setSelectedStatKey(null);
    setRoundWinner(null);

    if (nextOpponent.length === 0) {
      setMatchWinner('player');
      setRoundState('finished');
      addStars(5);
      playSfx('star');
      onRoundComplete?.({
        earnedStars: 5,
        rewardTitle: 'மாஷா அல்லாஹ்!',
        rewardSubtitle: 'நீங்கள் அனைத்து அட்டைகளையும் வென்று +5 நட்சத்திரங்கள் பெற்றுள்ளீர்கள்!',
        playAgainLabel: 'மீண்டும் விளையாடு',
        onPlayAgain: () => startNewGame(activeDeckId),
      });
    } else if (nextPlayer.length === 0) {
      setMatchWinner('ai');
      setRoundState('finished');
      playSfx('wrong');
    } else {
      setTurn(nextTurn);
      setRoundState('choosing');
    }
  };

  const statLabel = activeDeck.stats.find((s) => s.key === selectedStatKey)?.label || '';

  return (
    <section lang="ta" className="w-full max-w-4xl flex flex-col gap-gutter-lg font-['Noto_Sans_Tamil']">
      {/* Deck Selector Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
        {TAMIL_TRUMP_DECKS.map((deck) => {
          const isActive = deck.id === activeDeckId;
          return (
            <button
              key={deck.id}
              type="button"
              onClick={() => {
                playSfx('tap');
                startNewGame(deck.id);
              }}
              aria-pressed={isActive}
              className={`px-gutter-lg py-gutter-sm rounded-full font-tamil text-[14px] sm:text-[15px] font-bold transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 ${
                isActive
                  ? 'bg-primary text-on-primary shadow-[0_3px_0_#005049]'
                  : 'bg-surface-container text-on-surface-variant border border-outline-variant hover:border-deep-emerald-teal'
              }`}
            >
              {deck.title} ({deck.cards.length})
            </button>
          );
        })}
      </div>

      {/* Scoreboard & Turn Banner */}
      <div className="w-full rounded-xl bg-primary text-on-primary px-gutter-lg sm:px-gutter-xl py-gutter-md shadow-[0_12px_32px_-8px_rgba(13,148,136,0.28)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-tamil text-[20px] sm:text-[24px] font-bold">
            {activeDeck.title} — டிரம்ப் கார்டு
          </h2>
          <p className="font-tamil text-[14px] text-primary-container">
            {roundState === 'finished'
              ? 'ஆட்டம் நிறைவடைந்தது!'
              : roundState === 'revealed'
              ? roundWinner === 'player'
                ? `வெற்றி! "${statLabel}" மதிப்பில் நீங்கள் வென்றீர்கள்!`
                : roundWinner === 'ai'
                ? `கணினி வென்றது! "${statLabel}" மதிப்பில் கணினி அதிகம்!`
                : 'இரு அட்டைகளும் சமநிலை!'
              : turn === 'player'
              ? 'உங்கள் முறை! அட்டையில் உள்ள ஒரு பண்பைத் தொட்டுப் போட்டியிடுங்கள்.'
              : 'கணினியின் முறை! கணினி பண்பைத் தேர்ந்தெடுக்கிறது...'}
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <span className="inline-flex items-center gap-1 bg-secondary text-on-secondary px-gutter-md py-1.5 rounded-full font-tamil text-label-sm font-bold shadow-[0_3px_0_#CA8100] tabular-nums">
            உங்கள் அட்டைகள்: {playerDeck.length}
          </span>
          <span className="inline-flex items-center gap-1 bg-white/15 text-on-primary px-gutter-md py-1.5 rounded-full font-tamil text-label-sm font-bold tabular-nums">
            கணினி அட்டைகள்: {opponentDeck.length}
          </span>
        </div>
      </div>

      {/* Victory / Match Summary Screen */}
      {roundState === 'finished' ? (
        <article className="w-full max-w-xl mx-auto bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl px-gutter-xl py-section shadow-[0_12px_32px_-8px_rgba(13,148,136,0.12)] flex flex-col items-center text-center gap-gutter-lg">
          <div
            className={`inline-flex items-center justify-center w-20 h-20 rounded-full shadow-[0_5px_0_#CA8100] ${
              matchWinner === 'player' ? 'bg-secondary text-on-secondary' : 'bg-primary-container text-primary'
            }`}
          >
            <span
              className="material-symbols-outlined text-[42px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              {matchWinner === 'player' ? 'emoji_events' : 'sentiment_satisfied'}
            </span>
          </div>

          <div className="flex flex-col items-center gap-gutter-xs">
            <h3 className="font-tamil text-[26px] font-bold text-on-surface">
              {matchWinner === 'player' ? 'மாஷா அல்லாஹ்! வெற்றி!' : 'நல்ல முயற்சி!'}
            </h3>
            <p className="font-tamil text-[17px] text-on-surface-variant text-balance">
              {matchWinner === 'player'
                ? 'அனைத்து அட்டைகளையும் வென்று +5 நட்சத்திரங்கள் பெற்றுள்ளீர்கள்!'
                : 'கணினி அனைத்து அட்டைகளையும் கைப்பற்றியது. மீண்டும் விளையாடி வெல்லுங்கள்!'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => startNewGame(activeDeckId)}
            className="inline-flex items-center justify-center gap-gutter-xs bg-secondary text-on-secondary font-tamil text-[16px] font-bold px-gutter-xl py-gutter-md rounded-full shadow-[0_5px_0_#CA8100] hover:brightness-105 active:translate-y-0.5 transition-transform duration-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              replay
            </span>
            <span>மீண்டும் விளையாடு</span>
          </button>
        </article>
      ) : (
        <>
          {/* Two-Card Arena (Stacks cleanly on 360px+ mobile, side-by-side on md+) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-start">
            {playerTopCard && (
              <OrnateCard
                card={playerTopCard}
                statsMeta={activeDeck.stats}
                ownerLabel="உங்கள் அட்டை"
                isHidden={false}
                interactive={turn === 'player' && roundState === 'choosing'}
                selectedStatKey={selectedStatKey}
                winnerStatKey={roundState === 'revealed' ? selectedStatKey : null}
                didWinStat={
                  roundState === 'revealed'
                    ? roundWinner === 'player'
                      ? true
                      : roundWinner === 'ai'
                      ? false
                      : null
                    : null
                }
                onSelectStat={resolveStatComparison}
              />
            )}

            {opponentTopCard && (
              <OrnateCard
                card={opponentTopCard}
                statsMeta={activeDeck.stats}
                ownerLabel="கணினி அட்டை"
                isHidden={roundState === 'choosing'}
                interactive={false}
                selectedStatKey={selectedStatKey}
                winnerStatKey={roundState === 'revealed' ? selectedStatKey : null}
                didWinStat={
                  roundState === 'revealed'
                    ? roundWinner === 'ai'
                      ? true
                      : roundWinner === 'player'
                      ? false
                      : null
                    : null
                }
              />
            )}
          </div>

          {/* Round Result Action Bar */}
          {roundState === 'revealed' && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-gutter-md rounded-xl bg-surface-container border border-outline-variant px-gutter-lg py-gutter-md shadow-[0_8px_24px_-6px_rgba(13,148,136,0.12)]">
              <p
                role="status"
                aria-live="polite"
                className={`font-tamil text-[16px] font-bold text-center sm:text-left ${
                  roundWinner === 'player'
                    ? 'text-deep-emerald-teal'
                    : roundWinner === 'ai'
                    ? 'text-[#BA1A1A]'
                    : 'text-primary'
                }`}
              >
                {roundWinner === 'player'
                  ? `சூப்பர்! "${statLabel}" பிரிவில் நீங்கள் வென்றீர்கள் — 2 அட்டைகளும் உங்களுக்கு!`
                  : roundWinner === 'ai'
                  ? `"${statLabel}" பிரிவில் கணினி வென்றது — அட்டைகள் கணினிக்குச் செல்கின்றன.`
                  : 'சமநிலை — அட்டைகள் திரும்பப் பெறப்படுகின்றன.'}
              </p>

              <button
                type="button"
                onClick={handleNextRound}
                className="inline-flex items-center justify-center gap-gutter-xs bg-secondary text-on-secondary font-tamil text-[16px] font-bold px-gutter-xl py-gutter-sm rounded-full shadow-[0_5px_0_#CA8100] hover:brightness-105 active:translate-y-0.5 transition-transform duration-state-change cursor-pointer shrink-0"
              >
                <span>அடுத்த சுற்று →</span>
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
