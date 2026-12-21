import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAudio } from '../hooks/useAudio';
import { useTranslation } from '../hooks/useTranslation';

const DEPTH_LAYERS = Array.from({ length: 12 }, (_, index) => index + 1);

const PARTICLES = [
  { id: 1, left: '12%', top: '18%', size: 6, delay: '0s', duration: '4.6s', opacity: 0.7 },
  { id: 2, left: '22%', top: '72%', size: 5, delay: '0.6s', duration: '5.2s', opacity: 0.55 },
  { id: 3, left: '84%', top: '20%', size: 7, delay: '0.3s', duration: '4.9s', opacity: 0.75 },
  { id: 4, left: '78%', top: '74%', size: 5, delay: '1.1s', duration: '5.5s', opacity: 0.6 },
  { id: 5, left: '34%', top: '24%', size: 4, delay: '0.9s', duration: '4.2s', opacity: 0.65 },
  { id: 6, left: '66%', top: '22%', size: 6, delay: '1.5s', duration: '5.0s', opacity: 0.7 },
  { id: 7, left: '16%', top: '46%', size: 5, delay: '0.4s', duration: '5.8s', opacity: 0.5 },
  { id: 8, left: '88%', top: '48%', size: 6, delay: '1.2s', duration: '4.4s', opacity: 0.65 },
  { id: 9, left: '42%', top: '78%', size: 4, delay: '0.8s', duration: '5.1s', opacity: 0.6 },
  { id: 10, left: '58%', top: '80%', size: 6, delay: '0.2s', duration: '4.7s', opacity: 0.75 },
  { id: 11, left: '28%', top: '36%', size: 3, delay: '1.7s', duration: '3.9s', opacity: 0.8 },
  { id: 12, left: '72%', top: '36%', size: 4, delay: '0.5s', duration: '4.3s', opacity: 0.75 },
  { id: 13, left: '48%', top: '16%', size: 5, delay: '1.3s', duration: '5.4s', opacity: 0.6 },
  { id: 14, left: '20%', top: '60%', size: 4, delay: '1.9s', duration: '4.8s', opacity: 0.55 },
  { id: 15, left: '80%', top: '60%', size: 5, delay: '0.7s', duration: '5.3s', opacity: 0.65 },
  { id: 16, left: '38%', top: '64%', size: 3, delay: '1.4s', duration: '4.1s', opacity: 0.7 },
  { id: 17, left: '62%', top: '66%', size: 4, delay: '0.1s', duration: '4.5s', opacity: 0.7 },
  { id: 18, left: '8%', top: '34%', size: 4, delay: '1.6s', duration: '5.6s', opacity: 0.5 },
  { id: 19, left: '92%', top: '34%', size: 4, delay: '1.0s', duration: '5.1s', opacity: 0.55 },
];

export default function BismillahSplash() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { speak, stopSpeech, voiceoverEnabled } = useAudio();

  const [entered, setEntered] = useState(false);
  const [settled, setSettled] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [parallax, setParallax] = useState({ rotateX: 0, rotateY: 0 });
  const hasNavigatedRef = useRef(false);
  const speakRef = useRef(speak);
  const voiceEnabledRef = useRef(voiceoverEnabled);

  speakRef.current = speak;
  voiceEnabledRef.current = voiceoverEnabled;

  const goToWelcome = useCallback(() => {
    if (hasNavigatedRef.current) return;
    hasNavigatedRef.current = true;
    stopSpeech();
    navigate('/welcome', { replace: true });
  }, [navigate, stopSpeech]);

  useEffect(() => {
    document.title = t('splash.pageTitle');

    const enterFrame = requestAnimationFrame(() => {
      setEntered(true);
    });

    const settleTimer = setTimeout(() => {
      setSettled(true);
    }, 950);

    // Optional voiceover on splash without blocking load if browser restricts autoplay
    if (voiceEnabledRef.current) {
      try {
        speakRef.current(t('splash.bismillahArabic'), { lang: 'ar-SA', rate: 0.85 });
      } catch {
        // Autoplay restriction ignored cleanly
      }
    }

    // Smooth 0.5s fade-out starting at 3.3s, navigating to /welcome at 3.8s
    const fadeTimer = setTimeout(() => {
      setFadingOut(true);
    }, 3300);

    const navTimer = setTimeout(() => {
      goToWelcome();
    }, 3800);

    return () => {
      cancelAnimationFrame(enterFrame);
      clearTimeout(settleTimer);
      clearTimeout(fadeTimer);
      clearTimeout(navTimer);
    };
  }, [goToWelcome, t]);

  const handleMouseMove = (event) => {
    if (!settled) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const normX = (event.clientX - rect.left) / rect.width - 0.5;
    const normY = (event.clientY - rect.top) / rect.height - 0.5;
    setParallax({
      rotateX: Number((-normY * 10).toFixed(2)),
      rotateY: Number((normX * 14).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    setParallax({ rotateX: 0, rotateY: 0 });
  };

  const stageTransform = useMemo(() => {
    if (!entered) {
      return 'rotateX(24deg) rotateY(-18deg) scale(0.92)';
    }
    return `rotateX(${parallax.rotateX}deg) rotateY(${parallax.rotateY}deg) scale(1)`;
  }, [entered, parallax.rotateX, parallax.rotateY]);

  const arabicText = t('splash.bismillahArabic');

  return (
    <main
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative min-h-screen w-full overflow-hidden bg-transparent flex flex-col items-center justify-center px-gutter-lg py-gutter-xl select-none transition-opacity duration-500 ease-out ${
        fadingOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Soft radial golden-emerald glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 46%, rgba(245, 158, 11, 0.16) 0%, rgba(13, 148, 136, 0.1) 38%, rgba(255, 253, 247, 0) 74%)',
        }}
      />

      {/* Slowly rotating subtle Islamic 8-point geometric star pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden"
      >
        <svg
          className="w-[520px] h-[520px] sm:w-[680px] sm:h-[680px] text-deep-emerald-teal/10 animate-slow-spin"
          viewBox="0 0 200 200"
          fill="none"
        >
          <rect x="44" y="44" width="112" height="112" rx="6" stroke="currentColor" strokeWidth="1.2" />
          <rect
            x="44"
            y="44"
            width="112"
            height="112"
            rx="6"
            stroke="currentColor"
            strokeWidth="1.2"
            transform="rotate(45 100 100)"
          />
          <rect
            x="58"
            y="58"
            width="84"
            height="84"
            rx="4"
            stroke="#F59E0B"
            strokeOpacity="0.28"
            strokeWidth="1"
            transform="rotate(22.5 100 100)"
          />
          <rect
            x="58"
            y="58"
            width="84"
            height="84"
            rx="4"
            stroke="#F59E0B"
            strokeOpacity="0.28"
            strokeWidth="1"
            transform="rotate(67.5 100 100)"
          />
          <circle cx="100" cy="100" r="32" stroke="currentColor" strokeWidth="1" />
          <circle
            cx="100"
            cy="100"
            r="76"
            stroke="currentColor"
            strokeOpacity="0.5"
            strokeWidth="0.8"
            strokeDasharray="4 4"
          />
        </svg>
      </div>

      {/* Floating golden light particles */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {PARTICLES.map((particle) => (
          <span
            key={particle.id}
            className="absolute rounded-full animate-gold-float"
            style={{
              left: particle.left,
              top: particle.top,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              opacity: particle.opacity,
              animationDelay: particle.delay,
              animationDuration: particle.duration,
              background: 'radial-gradient(circle, #FDE68A 0%, #F59E0B 65%, rgba(245,158,11,0) 100%)',
              boxShadow: '0 0 10px 2px rgba(245, 158, 11, 0.35)',
            }}
          />
        ))}
      </div>

      {/* Subtle top-right Skip Intro pill */}
      <div className="fixed top-6 right-6 z-30">
        <button
          type="button"
          onClick={goToWelcome}
          aria-label={t('splash.skipIntroAria')}
          className="inline-flex items-center gap-1.5 bg-surface-container/90 hover:bg-primary-container/60 text-on-surface-variant font-label text-label-sm px-gutter-md py-gutter-sm rounded-full border border-outline-variant shadow-[0_4px_12px_-4px_rgba(13,148,136,0.14)] transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 cursor-pointer"
        >
          <span>{t('splash.skipIntro')}</span>
        </button>
      </div>

      {/* Center 3D Perspective Stage */}
      <div
        className="relative z-10 w-full max-w-4xl flex flex-col items-center text-center gap-gutter-lg"
        style={{ perspective: '1000px' }}
      >
        {/* 3D Extruded Metallic Gold Bismillah Calligraphy */}
        <div
          className={`relative inline-block transition-transform ${
            settled ? 'duration-150 ease-out' : 'duration-1000 ease-surface-enter'
          }`}
          style={{
            transformStyle: 'preserve-3d',
            transform: stageTransform,
          }}
        >
          {/* 12 stacked depth-offset layers for true CSS 3D extrusion */}
          {DEPTH_LAYERS.map((layer) => {
            const isDeepest = layer === DEPTH_LAYERS.length;
            const depthColor = layer <= 5 ? '#B45309' : '#92400E';
            return (
              <span
                key={layer}
                aria-hidden="true"
                dir="rtl"
                lang="ar"
                className="pointer-events-none absolute inset-0 font-arabic font-bold text-[clamp(28px,7.2vw,72px)] leading-[1.9] tracking-normal whitespace-nowrap px-2"
                style={{
                  color: depthColor,
                  transform: `translate3d(0px, ${layer * 0.65}px, ${-layer * 1.4}px)`,
                  textShadow: isDeepest
                    ? '0 14px 28px rgba(146, 64, 14, 0.28), 0 8px 20px rgba(13, 148, 136, 0.14)'
                    : 'none',
                }}
              >
                {arabicText}
              </span>
            );
          })}

          {/* Bright Gold Gradient Top Face */}
          <h1
            dir="rtl"
            lang="ar"
            className="relative font-arabic font-bold text-[clamp(28px,7.2vw,72px)] leading-[1.9] tracking-normal whitespace-nowrap px-2"
            style={{
              transform: 'translateZ(2px)',
              backgroundImage: 'linear-gradient(180deg, #FDE68A 0%, #F59E0B 52%, #D97706 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              color: 'transparent',
              filter: 'drop-shadow(0 2px 6px rgba(245, 158, 11, 0.28))',
            }}
          >
            {arabicText}
          </h1>
        </div>

        {/* Subtitle fade-in in Nunito */}
        <p
          className={`font-display font-bold text-[18px] sm:text-[22px] text-primary max-w-xl text-balance transition-all duration-700 delay-300 ease-surface-enter ${
            entered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
          }`}
        >
          {t('splash.bismillahEnglish')}
        </p>
      </div>
    </main>
  );
}
