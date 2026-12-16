import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAudio } from '../hooks/useAudio';
import { useTranslation } from '../hooks/useTranslation';

const CENTERPIECE_IMG_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrC_lnwm4LyF2tK3VvaqwG6pVat30PVWac-7HNchv6Rlbp8PJdbE8tc3MdA8w8t-6qJ_5uzyMqsLprF5QyxnvjIkrP2taey9_scBjCh0dVdKSu9dmd-gY13vvoZZWz945xsAY6O2P8HbGppcaPxIDR_ofiXMxpv79CHDj4H_meX6fWhg9aoYSutEDy1SO7YAfkw7GYudOWDOxCWgy-vxRA7Dap4OFoSCUiADam0Y4X6HLEVuPLfK32qSw8Nkayd-E3cW';

export default function Welcome() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isSpeaking, speak, playSfx } = useAudio();
  const [feedback, setFeedback] = useState('');
  const [feedbackVisible, setFeedbackVisible] = useState(false);
  const feedbackTimerRef = useRef(null);

  useEffect(() => {
    document.title = t('welcome.pageTitle');
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
    };
  }, [t]);

  const showFeedback = (message) => {
    setFeedback(message);
    setFeedbackVisible(true);
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = setTimeout(() => {
      setFeedbackVisible(false);
    }, 2800);
  };

  const handleListen = () => {
    speak(t('welcome.shahadahArabic'), {
      lang: 'ar-SA',
      rate: 0.85,
      ignoreMute: true,
    });
    showFeedback(t('welcome.playingFeedback'));
  };

  const handleGetStarted = () => {
    playSfx('tap');
    navigate('/home');
  };

  return (
    <main className="relative min-h-screen w-full flex flex-col items-center justify-center px-gutter-lg py-gutter-xl overflow-x-hidden">
      {/* Subtle ambient Islamic 8-pointed geometric star accents */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <svg className="absolute -top-12 -left-12 w-56 h-56 text-deep-emerald-teal/10" viewBox="0 0 100 100" fill="none">
          <rect x="22" y="22" width="56" height="56" rx="4" stroke="currentColor" strokeWidth="1.5" />
          <rect
            x="22"
            y="22"
            width="56"
            height="56"
            rx="4"
            stroke="currentColor"
            strokeWidth="1.5"
            transform="rotate(45 50 50)"
          />
          <circle cx="50" cy="50" r="14" stroke="currentColor" strokeWidth="1.2" />
        </svg>
        <svg className="absolute -bottom-16 -right-12 w-64 h-64 text-warm-gold/15" viewBox="0 0 100 100" fill="none">
          <rect x="20" y="20" width="60" height="60" rx="4" stroke="currentColor" strokeWidth="1.5" />
          <rect
            x="20"
            y="20"
            width="60"
            height="60"
            rx="4"
            stroke="currentColor"
            strokeWidth="1.5"
            transform="rotate(45 50 50)"
          />
          <circle cx="50" cy="50" r="16" stroke="currentColor" strokeWidth="1.2" />
        </svg>
        <svg className="hidden md:block absolute top-1/4 right-12 w-12 h-12 text-warm-gold/30" viewBox="0 0 48 48" fill="none">
          <path d="M24 4L28.5 19.5L44 24L28.5 28.5L24 44L19.5 28.5L4 24L19.5 19.5L24 4Z" fill="currentColor" />
        </svg>
        <svg className="hidden md:block absolute bottom-1/4 left-12 w-10 h-10 text-deep-emerald-teal/20" viewBox="0 0 48 48" fill="none">
          <path d="M24 4L28.5 19.5L44 24L28.5 28.5L24 44L19.5 28.5L4 24L19.5 19.5L24 4Z" fill="currentColor" />
        </svg>
      </div>

      {/* Centered Welcome Stack */}
      <div className="relative z-10 w-full max-w-2xl flex flex-col items-center gap-gutter-lg">
        {/* Centerpiece Visual: Ornate Islamic Pointed-Arch Frame with Holy Kaaba & Allah Calligraphy */}
        <section aria-label={t('welcome.centerpieceAria')} className="w-full flex flex-col items-center">
          <div className="relative w-full max-w-[340px] sm:max-w-[380px] rounded-xl bg-surface-container p-gutter-sm border border-outline-variant shadow-[0_16px_40px_-10px_rgba(13,148,136,0.16)]">
            <div className="overflow-hidden rounded-lg bg-surface-container-low">
              <img
                src={CENTERPIECE_IMG_URL}
                alt={t('welcome.centerpieceAlt')}
                className="w-full aspect-[3/4] object-cover block"
              />
            </div>
          </div>
        </section>

        {/* Trilingual Text Card */}
        <article
          data-component-id="card-elevated"
          data-component-type="card"
          data-component-variant="elevated"
          className="w-full bg-surface-container border border-outline-variant rounded-xl px-gutter-lg py-gutter-xl sm:px-gutter-xl shadow-[0_12px_32px_-8px_rgba(13,148,136,0.12)] flex flex-col items-center text-center gap-gutter-md"
        >
          {/* Arabic Calligraphy + Audio Pronunciation Speaker Icon */}
          <div className="w-full flex items-center justify-center gap-gutter-md flex-wrap">
            <h1
              dir="rtl"
              lang="ar"
              data-component-id="typography-arabic"
              data-component-type="typography"
              data-component-variant="arabic"
              data-design-text-token="arabic-lg"
              className="font-arabic text-arabic-lg-mobile sm:text-arabic-lg text-primary leading-relaxed"
            >
              {t('welcome.shahadahArabic')}
            </h1>

            {/* Subtle Audio Pronunciation Speaker Icon */}
            <button
              id="audio-btn"
              data-component-id="button-icon"
              data-component-type="button"
              data-component-variant="icon"
              type="button"
              onClick={handleListen}
              aria-label={t('welcome.listenAria')}
              title={t('welcome.listenTitle')}
              className={`inline-flex items-center justify-center w-11 h-11 rounded-full bg-primary-container/60 text-primary hover:bg-primary-container active:scale-95 transition-transform duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 cursor-pointer shrink-0 ${
                isSpeaking ? 'is-speaking' : ''
              }`}
            >
              <span id="audio-icon" className="material-symbols-outlined text-[22px]" aria-hidden="true">
                {isSpeaking ? 'graphic_eq' : 'volume_up'}
              </span>
            </button>
          </div>

          {/* Subtle Emerald-Teal Divider */}
          <div className="w-20 h-1 rounded-full bg-deep-emerald-teal/25" aria-hidden="true" />

          {/* English & Tamil Translations */}
          <div className="flex flex-col items-center gap-gutter-sm max-w-prose">
            <p
              lang="en"
              data-component-id="typography-body"
              data-component-type="typography"
              data-component-variant="body"
              data-design-text-token="body-lg"
              className="font-body text-body-lg text-on-surface text-pretty"
            >
              {t('welcome.shahadahEnglish')}
            </p>

            <p
              lang="ta"
              data-design-text-token="body-md"
              className="font-tamil text-body-md text-on-surface-variant text-pretty leading-relaxed"
            >
              {t('welcome.shahadahTamil')}
            </p>
          </div>
        </article>

        {/* Bottom CTA: Large Chunky Golden-Amber Tactile Button */}
        <div className="pt-gutter-xs flex flex-col items-center gap-gutter-sm">
          <button
            id="get-started-btn"
            data-component-id="button-with-icon"
            data-component-type="button"
            data-component-variant="with-icon"
            type="button"
            onClick={handleGetStarted}
            className="inline-flex items-center justify-center gap-gutter-sm bg-secondary text-on-secondary font-label text-label-lg px-section py-gutter-md rounded-full shadow-[0_6px_0_#CA8100,0_14px_28px_-4px_rgba(245,158,11,0.38)] hover:brightness-105 active:translate-y-1 active:shadow-[0_2px_0_#CA8100] transition-transform duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 cursor-pointer"
          >
            <span data-design-text-token="label-lg">{t('welcome.getStarted')}</span>
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>

          <p
            id="status-feedback"
            role="status"
            aria-live="polite"
            className={`font-label text-label-sm text-primary min-h-[20px] transition-opacity duration-state-change ${
              feedbackVisible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {feedback}
          </p>
        </div>
      </div>
    </main>
  );
}
