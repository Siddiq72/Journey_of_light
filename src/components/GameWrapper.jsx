import { Link } from 'react-router-dom';
import { useAppState } from '../context/AppContext';
import { useAudio } from '../hooks/useAudio';
import { useTranslation } from '../hooks/useTranslation';

export default function GameWrapper({
  title,
  rewardStars = 0,
  showRewardModal = false,
  onCloseRewardModal,
  onPlayAgain,
  rewardTitle,
  rewardSubtitle,
  playAgainLabel,
  secondaryActionLabel,
  onSecondaryAction,
  continueLabel,
  children,
}) {
  const { t } = useTranslation();
  const { stars, voiceoverEnabled, toggleVoiceover, sfxEnabled, toggleSfx } = useAppState();
  const { playSfx } = useAudio();

  const starLabel = stars === 1 ? t('header.starsSingle') : t('header.starsPlural');

  return (
    <div className="min-h-screen w-full flex flex-col bg-transparent">
      {/* Shared Game Top Bar */}
      <header className="w-full bg-surface-container/90 border-b border-outline-variant sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <Link
              to="/home"
              className="inline-flex items-center gap-gutter-xs bg-surface-container-high hover:bg-primary-container/50 text-on-surface-variant font-label text-label-sm px-gutter-md py-gutter-sm rounded-full border border-outline-variant transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
              <span>{t('gameWrapper.backToHome')}</span>
            </Link>

            {title && (
              <h1 className="font-headline font-tamil text-headline-md text-on-surface tracking-tight">
                {title}
              </h1>
            )}
          </div>

          <div className="flex items-center gap-gutter-sm sm:gap-gutter-md">
            <div className="inline-flex items-center gap-gutter-xs bg-secondary text-on-secondary font-label text-label-sm px-gutter-md py-gutter-sm rounded-full shadow-[0_4px_0_#CA8100] tabular-nums">
              <span
                className="material-symbols-outlined text-[20px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                star
              </span>
              <span>
                {stars} {starLabel}
              </span>
            </div>

            <div
              className="inline-flex items-center bg-surface-container border border-outline-variant rounded-full p-gutter-xs gap-gutter-xs shadow-[0_4px_12px_-4px_rgba(13,148,136,0.12)]"
              role="group"
              aria-label={t('header.audioControlsAria')}
            >
              <button
                type="button"
                onClick={() => {
                  toggleVoiceover();
                  playSfx('tap');
                }}
                aria-pressed={voiceoverEnabled}
                aria-label={t('header.voiceToggleAria')}
                title={voiceoverEnabled ? t('header.voiceOnTitle') : t('header.voiceOffTitle')}
                className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-1.5 rounded-full font-label text-label-sm transition-colors duration-state-change cursor-pointer ${
                  voiceoverEnabled
                    ? 'bg-primary-container text-on-primary-container'
                    : 'bg-surface-container-high text-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {voiceoverEnabled ? 'record_voice_over' : 'voice_over_off'}
                </span>
                <span className="hidden sm:inline">{t('header.voiceLabel')}</span>
              </button>

              <button
                type="button"
                onClick={toggleSfx}
                aria-pressed={sfxEnabled}
                aria-label={t('header.sfxToggleAria')}
                title={sfxEnabled ? t('header.sfxOnTitle') : t('header.sfxOffTitle')}
                className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-1.5 rounded-full font-label text-label-sm transition-colors duration-state-change cursor-pointer ${
                  sfxEnabled
                    ? 'bg-primary-container text-on-primary-container'
                    : 'bg-surface-container-high text-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {sfxEnabled ? 'music_note' : 'music_off'}
                </span>
                <span className="hidden sm:inline">{t('header.sfxLabel')}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Game Stage */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-gutter-lg py-gutter-xl flex flex-col items-center justify-center">
        {children}
      </main>

      {/* Shared Star Reward Modal */}
      {showRewardModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 px-gutter-lg"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reward-modal-title"
          onClick={onCloseRewardModal}
        >
          <div
            className="w-full max-w-md bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl p-gutter-xl shadow-[0_16px_40px_-10px_rgba(13,148,136,0.25)] flex flex-col items-center text-center gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-secondary text-on-secondary shadow-[0_4px_0_#CA8100]">
              <span
                className="material-symbols-outlined text-[36px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                star
              </span>
            </div>

            <h2 id="reward-modal-title" className="font-headline font-tamil text-headline-lg text-on-surface">
              {rewardTitle || t('gameWrapper.rewardModal.title')}
            </h2>
            <p className="font-body font-tamil text-body-md text-on-surface-variant text-pretty">
              {rewardSubtitle || t('gameWrapper.rewardModal.subtitle')}
            </p>

            {rewardStars > 0 && (
              <div className="inline-flex items-center gap-gutter-xs bg-secondary-container text-on-secondary-container font-label text-label-lg px-gutter-lg py-gutter-sm rounded-full">
                <span>
                  {t('gameWrapper.rewardModal.earnedPrefix')}
                  {rewardStars} {rewardStars === 1 ? t('header.starsSingle') : t('header.starsPlural')}
                </span>
              </div>
            )}

            <div className="w-full flex flex-wrap items-center justify-center gap-gutter-sm pt-gutter-sm">
              {onPlayAgain && (
                <button
                  type="button"
                  onClick={onPlayAgain}
                  className="px-gutter-lg py-gutter-sm rounded-full bg-secondary text-on-secondary font-label font-tamil text-label-sm shadow-[0_4px_0_#CA8100] hover:brightness-105 cursor-pointer"
                >
                  {playAgainLabel || t('gameWrapper.rewardModal.playAgainButton')}
                </button>
              )}
              {secondaryActionLabel && onSecondaryAction && (
                <button
                  type="button"
                  onClick={onSecondaryAction}
                  className="px-gutter-lg py-gutter-sm rounded-full bg-surface-container-high text-on-surface-variant font-label font-tamil text-label-sm border border-outline-variant hover:bg-primary-container/50 cursor-pointer"
                >
                  {secondaryActionLabel}
                </button>
              )}
              <Link
                to="/home"
                className="px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary font-label font-tamil text-label-sm shadow-[0_3px_0_#005049] hover:brightness-105"
              >
                {continueLabel || t('gameWrapper.rewardModal.continueButton')}
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
