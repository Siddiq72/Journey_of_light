import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import GameWrapper from '../components/GameWrapper';
import { gamesRegistry } from '../data/gamesRegistry';
import { useTranslation } from '../hooks/useTranslation';

export default function GamePlayer() {
  const { gameId } = useParams();
  const { t } = useTranslation();
  const [rewardState, setRewardState] = useState({
    open: false,
    earnedStars: 0,
    rewardTitle: undefined,
    rewardSubtitle: undefined,
    playAgainLabel: undefined,
    secondaryActionLabel: undefined,
    onPlayAgain: undefined,
    onSecondaryAction: undefined,
  });

  const game = gamesRegistry.find((entry) => entry.id === gameId);
  const GameComponent = game?.component;

  useEffect(() => {
    document.title = game?.title
      ? `${game.title} — ${t('brand.name')}`
      : t('gamePlayer.pageTitle');
  }, [game, t]);

  const handleRoundComplete = useCallback((payload) => {
    setRewardState({
      open: true,
      earnedStars: payload?.earnedStars ?? 0,
      rewardTitle: payload?.rewardTitle,
      rewardSubtitle: payload?.rewardSubtitle,
      playAgainLabel: payload?.playAgainLabel,
      secondaryActionLabel: payload?.secondaryActionLabel,
      onPlayAgain: payload?.onPlayAgain,
      onSecondaryAction: payload?.onSecondaryAction,
    });
  }, []);

  const handleResetModal = useCallback(() => {
    setRewardState((prev) => ({ ...prev, open: false }));
  }, []);

  return (
    <GameWrapper
      title={game?.title}
      rewardStars={rewardState.earnedStars}
      showRewardModal={rewardState.open}
      onCloseRewardModal={handleResetModal}
      rewardTitle={rewardState.rewardTitle}
      rewardSubtitle={rewardState.rewardSubtitle}
      playAgainLabel={rewardState.playAgainLabel}
      secondaryActionLabel={rewardState.secondaryActionLabel}
      onSecondaryAction={rewardState.onSecondaryAction}
      onPlayAgain={rewardState.onPlayAgain}
    >
      {GameComponent ? (
        <GameComponent
          onRoundComplete={handleRoundComplete}
          onResetModal={handleResetModal}
        />
      ) : (
        <article
          data-component-id="card-elevated"
          data-component-type="card"
          data-component-variant="elevated"
          className="w-full max-w-xl bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl px-gutter-xl py-section shadow-[0_12px_32px_-8px_rgba(13,148,136,0.12)] flex flex-col items-center text-center gap-gutter-lg"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-container text-primary">
            <span className="material-symbols-outlined text-[36px]" aria-hidden="true">
              {game?.icon || 'auto_awesome'}
            </span>
          </div>

          <div className="flex flex-col items-center gap-gutter-sm max-w-md">
            <h2 className="font-headline text-headline-lg text-on-surface text-balance">
              {game?.title || t('gamePlayer.notFoundTitle')}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              {game?.description || t('gamePlayer.notFoundDescription')}
            </p>
          </div>

          <Link
            to="/home"
            className="inline-flex items-center justify-center gap-gutter-sm bg-secondary text-on-secondary font-label text-label-lg px-gutter-xl py-gutter-md rounded-full shadow-[0_6px_0_#CA8100,0_14px_28px_-4px_rgba(245,158,11,0.38)] hover:brightness-105 active:translate-y-1 active:shadow-[0_2px_0_#CA8100] transition-transform duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              home
            </span>
            <span>{t('gamePlayer.returnHome')}</span>
          </Link>
        </article>
      )}
    </GameWrapper>
  );
}
