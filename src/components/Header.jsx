import { Link } from 'react-router-dom';
import { useAppState } from '../context/AppContext';
import { useAudio } from '../hooks/useAudio';
import { useTranslation } from '../hooks/useTranslation';

export default function Header({ onStatusMessage, onOpenParents }) {
  const { t } = useTranslation();
  const { stars, voiceoverEnabled, toggleVoiceover, sfxEnabled, toggleSfx } = useAppState();
  const { playSfx } = useAudio();

  const handleToggleVoice = () => {
    const nextEnabled = !voiceoverEnabled;
    toggleVoiceover();
    playSfx('tap');
    onStatusMessage?.(
      nextEnabled ? t('header.voiceEnabledStatus') : t('header.voiceMutedStatus')
    );
  };

  const handleToggleSfx = () => {
    const nextEnabled = !sfxEnabled;
    toggleSfx();
    onStatusMessage?.(
      nextEnabled ? t('header.sfxEnabledStatus') : t('header.sfxMutedStatus')
    );
  };

  const starLabel = stars === 1 ? t('header.starsSingle') : t('header.starsPlural');

  return (
    <header className="w-full bg-surface-container/90 border-b border-outline-variant sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        {/* Left: Journey Of Light Logo + Revisit Welcome Button */}
        <div className="flex items-center gap-gutter-md">
          <Link
            to="/home"
            className="flex items-center gap-gutter-sm group focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 rounded-full pr-gutter-sm"
          >
            {/* Playful Golden Crescent-and-Star Geometric Emblem */}
            <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-primary text-secondary shadow-[0_3px_0_#005049]">
              <svg className="w-6 h-6" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <path
                  d="M18.8 5.2C13.2 5.2 8.7 9.7 8.7 15.3C8.7 20.9 13.2 25.4 18.8 25.4C21.1 25.4 23.2 24.6 24.9 23.3C22.4 24.1 19.6 23.4 17.7 21.5C14.8 18.6 14.8 13.8 17.7 10.9C19.6 9 22.4 8.3 24.9 9.1C23.2 7.8 21.1 5.2 18.8 5.2Z"
                  fill="currentColor"
                />
                <path
                  d="M23.5 11.5L24.4 13.8L26.8 14.6L24.4 15.4L23.5 17.7L22.6 15.4L20.2 14.6L22.6 13.8L23.5 11.5Z"
                  fill="currentColor"
                />
              </svg>
            </span>
            <span
              className="font-headline text-headline-md text-on-surface tracking-tight"
              data-design-text-token="headline-md"
            >
              {t('brand.name')}
            </span>
          </Link>

          <Link
            to="/welcome"
            className="inline-flex items-center gap-gutter-xs bg-surface-container-high hover:bg-primary-container/50 text-on-surface-variant font-label text-label-sm px-gutter-md py-gutter-sm rounded-full border border-outline-variant transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              wb_twilight
            </span>
            <span data-design-text-token="label-sm">{t('header.welcomeButton')}</span>
          </Link>
        </div>

        {/* Right: Star Counter + Audio Control Pill + Parents Button */}
        <div className="flex items-center gap-gutter-sm sm:gap-gutter-md flex-wrap">
          {/* Chunky Golden-Amber Star Counter Pill */}
          <div className="inline-flex items-center gap-gutter-xs bg-secondary text-on-secondary font-label text-label-sm px-gutter-md py-gutter-sm rounded-full shadow-[0_4px_0_#CA8100] tabular-nums">
            <span
              className="material-symbols-outlined text-[20px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              star
            </span>
            <span data-design-text-token="label-sm">
              {stars} {starLabel}
            </span>
          </div>

          {/* Interactive Audio Control Pill (Voiceover + Sound Effects) */}
          <div
            className="inline-flex items-center bg-surface-container border border-outline-variant rounded-full p-gutter-xs gap-gutter-xs shadow-[0_4px_12px_-4px_rgba(13,148,136,0.12)]"
            role="group"
            aria-label={t('header.audioControlsAria')}
          >
            <button
              id="toggle-voiceover"
              type="button"
              onClick={handleToggleVoice}
              aria-pressed={voiceoverEnabled}
              aria-label={t('header.voiceToggleAria')}
              title={voiceoverEnabled ? t('header.voiceOnTitle') : t('header.voiceOffTitle')}
              className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-1.5 rounded-full font-label text-label-sm transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 ${
                voiceoverEnabled
                  ? 'bg-primary-container text-on-primary-container'
                  : 'bg-surface-container-high text-on-surface-variant'
              }`}
            >
              <span id="voiceover-icon" className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {voiceoverEnabled ? 'record_voice_over' : 'voice_over_off'}
              </span>
              <span className="hidden sm:inline" data-design-text-token="label-sm">
                {t('header.voiceLabel')}
              </span>
            </button>

            <button
              id="toggle-sfx"
              type="button"
              onClick={handleToggleSfx}
              aria-pressed={sfxEnabled}
              aria-label={t('header.sfxToggleAria')}
              title={sfxEnabled ? t('header.sfxOnTitle') : t('header.sfxOffTitle')}
              className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-1.5 rounded-full font-label text-label-sm transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 ${
                sfxEnabled
                  ? 'bg-primary-container text-on-primary-container'
                  : 'bg-surface-container-high text-on-surface-variant'
              }`}
            >
              <span id="sfx-icon" className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {sfxEnabled ? 'music_note' : 'music_off'}
              </span>
              <span className="hidden sm:inline" data-design-text-token="label-sm">
                {t('header.sfxLabel')}
              </span>
            </button>
          </div>

          {/* Subtle Parents Button with Lock Icon */}
          <button
            id="parents-btn"
            type="button"
            onClick={onOpenParents}
            className="inline-flex items-center gap-gutter-xs bg-surface-container hover:bg-surface-container-high text-on-surface-variant font-label text-label-sm px-gutter-md py-gutter-sm rounded-full border border-outline-variant transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              lock
            </span>
            <span data-design-text-token="label-sm">{t('header.parentsButton')}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
