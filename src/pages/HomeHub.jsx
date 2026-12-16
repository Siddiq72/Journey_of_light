import { useEffect, useMemo, useRef, useState } from 'react';
import GameCard from '../components/GameCard';
import Header from '../components/Header';
import LanternIllustration from '../components/LanternIllustration';
import ParentGateModal from '../components/ParentGateModal';
import { gamesRegistry } from '../data/gamesRegistry';
import { useAudio } from '../hooks/useAudio';
import { useTranslation } from '../hooks/useTranslation';

const FILTER_KEYS = [
  'all',
  'ages-4-6',
  'ages-7-9',
  'ages-10-plus',
  'quran-duas',
  'daily-habits',
  'prophets-seerah',
];

export default function HomeHub() {
  const { t } = useTranslation();
  const { playSfx } = useAudio();
  const [activeFilter, setActiveFilter] = useState('all');
  const [parentsModalOpen, setParentsModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusVisible, setStatusVisible] = useState(false);
  const statusTimerRef = useRef(null);

  useEffect(() => {
    document.title = t('home.pageTitle');
    return () => {
      if (statusTimerRef.current) {
        clearTimeout(statusTimerRef.current);
      }
    };
  }, [t]);

  const showStatus = (message) => {
    setStatusMessage(message);
    setStatusVisible(true);
    if (statusTimerRef.current) {
      clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = setTimeout(() => {
      setStatusVisible(false);
    }, 2600);
  };

  const filteredGames = useMemo(() => {
    if (activeFilter === 'all') {
      return gamesRegistry;
    }
    const normalize = (val) => String(val || '').replace(/[–—]/g, '-').toLowerCase();
    const labelMap = {
      'ages-4-6': ['4-6', '4–6'],
      'ages-7-9': ['7-9', '7–9'],
      'ages-10-plus': ['10+'],
      'quran-duas': ['quran & duas'],
      'daily-habits': ['daily habits'],
      'prophets-seerah': ['prophets & seerah'],
    };
    const aliases = labelMap[activeFilter] || [];
    return gamesRegistry.filter(
      (game) =>
        game.ageGroups?.includes(activeFilter) ||
        game.categories?.includes(activeFilter) ||
        aliases.includes(normalize(game.ageGroup)) ||
        aliases.includes(normalize(game.category))
    );
  }, [activeFilter]);

  const handleSelectFilter = (filterKey) => {
    setActiveFilter(filterKey);
    playSfx('tap');
  };

  return (
    <div className="min-h-screen w-full flex flex-col">
      {/* 1. Top Navigation Bar */}
      <Header
        onStatusMessage={showStatus}
        onOpenParents={() => {
          playSfx('tap');
          setParentsModalOpen(true);
        }}
      />

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        {/* 2. Compact Welcome Banner */}
        <section
          aria-label={t('home.bannerAria')}
          className="relative overflow-hidden rounded-xl bg-primary text-on-primary px-gutter-xl py-gutter-lg shadow-[0_12px_32px_-8px_rgba(13,148,136,0.28)] flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-md"
        >
          {/* Subtle Islamic Geometric Star Patterns */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <svg className="absolute -right-8 -top-10 w-52 h-52 text-on-primary/10" viewBox="0 0 100 100" fill="none">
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
            <svg className="hidden md:block absolute left-1/3 -bottom-14 w-36 h-36 text-warm-gold/20" viewBox="0 0 100 100" fill="none">
              <rect x="24" y="24" width="52" height="52" rx="4" stroke="currentColor" strokeWidth="1.5" />
              <rect
                x="24"
                y="24"
                width="52"
                height="52"
                rx="4"
                stroke="currentColor"
                strokeWidth="1.5"
                transform="rotate(45 50 50)"
              />
            </svg>
          </div>

          <div className="relative z-10 flex flex-col gap-gutter-xs">
            <span dir="rtl" lang="ar" className="font-arabic text-headline-md text-secondary-container leading-normal">
              {t('home.bannerArabic')}
            </span>
            <h1
              className="font-headline text-display-lg-mobile md:text-headline-lg text-on-primary text-balance"
              data-design-text-token="headline-lg"
            >
              {t('home.bannerHeading')}
            </h1>
          </div>
        </section>

        {/* 3. Age & Topic Filter Bar */}
        <nav aria-label={t('home.filtersAria')} className="flex flex-wrap items-center gap-gutter-sm">
          {FILTER_KEYS.map((filterKey) => {
            const isActive = activeFilter === filterKey;
            return (
              <button
                key={filterKey}
                type="button"
                data-filter={filterKey}
                aria-pressed={isActive}
                onClick={() => handleSelectFilter(filterKey)}
                className={`filter-pill inline-flex items-center px-gutter-md py-gutter-sm rounded-full font-label text-label-sm transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30 ${
                  isActive
                    ? 'bg-primary text-on-primary shadow-[0_3px_0_#005049]'
                    : 'bg-surface-container text-on-surface-variant border border-outline-variant hover:border-deep-emerald-teal'
                }`}
              >
                <span data-design-text-token="label-sm">{t(`home.filters.${filterKey}`)}</span>
              </button>
            );
          })}
        </nav>

        {/* 4. Games Grid or Empty State */}
        <section aria-label={t('home.gamesSectionAria')} className="w-full flex items-center justify-center py-gutter-lg">
          {filteredGames.length === 0 ? (
            <article
              data-component-id="card-elevated"
              data-component-type="card"
              data-component-variant="elevated"
              className="w-full max-w-xl bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl px-gutter-xl py-section shadow-[0_12px_32px_-8px_rgba(13,148,136,0.12)] flex flex-col items-center text-center gap-gutter-lg"
            >
              <div className="w-full max-w-[260px] overflow-hidden rounded-lg bg-surface-container-low border border-outline-variant/60">
                <LanternIllustration ariaLabel={t('home.emptyState.imageAlt')} />
              </div>

              <div className="flex flex-col items-center gap-gutter-sm max-w-md">
                <h2 className="font-headline text-headline-lg text-on-surface text-balance" data-design-text-token="headline-lg">
                  {t('home.emptyState.title')}
                </h2>
                <p className="font-body text-body-md text-on-surface-variant text-pretty" data-design-text-token="body-md">
                  {t('home.emptyState.description')}
                </p>
              </div>
            </article>
          ) : (
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
              {filteredGames.map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          )}
        </section>

        {/* Subtle Interactive Status Toast */}
        <p
          id="hub-status"
          role="status"
          aria-live="polite"
          className={`text-center font-label text-label-sm text-primary min-h-[20px] transition-opacity duration-state-change ${
            statusVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {statusMessage}
        </p>
      </main>

      <ParentGateModal isOpen={parentsModalOpen} onClose={() => setParentsModalOpen(false)} />
    </div>
  );
}
