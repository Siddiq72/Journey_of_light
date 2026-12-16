import { Link } from 'react-router-dom';
import { useTranslation } from '../hooks/useTranslation';

export default function GameCard({ game }) {
  const { t } = useTranslation();
  const ThumbnailComponent = game.thumbnailComponent;
  const ageLabel =
    game.ageGroup ||
    (Array.isArray(game.ageGroups) && game.ageGroups.length > 0
      ? t(`home.filters.${game.ageGroups[0]}`, game.ageGroups[0])
      : null);

  return (
    <article
      data-component-id="card-elevated"
      data-component-type="card"
      data-component-variant="elevated"
      className="w-full bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl p-gutter-lg shadow-[0_12px_32px_-8px_rgba(13,148,136,0.12)] flex flex-col justify-between gap-gutter-md transition-transform duration-state-change ease-state-change hover:-translate-y-0.5"
    >
      <div className="flex flex-col gap-gutter-md">
        {ThumbnailComponent ? (
          <div className="w-full aspect-[4/3] overflow-hidden rounded-lg bg-surface-container-low border border-outline-variant/60">
            <ThumbnailComponent />
          </div>
        ) : game.thumbnail ? (
          <div className="w-full overflow-hidden rounded-lg bg-surface-container-low border border-outline-variant/60">
            <img
              src={game.thumbnail}
              alt={game.title}
              className="w-full aspect-[4/3] object-cover block"
            />
          </div>
        ) : (
          <div className="w-full aspect-[4/3] rounded-lg bg-primary-container/40 border border-outline-variant/60 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-[48px]" aria-hidden="true">
              {game.icon || 'auto_stories'}
            </span>
          </div>
        )}

        <div className="flex flex-col gap-gutter-xs">
          <h3 className="font-headline font-tamil text-headline-md text-on-surface text-balance">
            {game.title}
          </h3>
          {game.subtitle && (
            <p className="font-label text-label-sm text-primary">
              {game.subtitle}
            </p>
          )}
          {game.description && (
            <p className="font-body font-tamil text-body-md text-on-surface-variant text-pretty">
              {game.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs flex-wrap">
        <div className="flex items-center gap-gutter-xs flex-wrap">
          {ageLabel && (
            <span className="inline-flex items-center px-gutter-sm py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label text-label-sm border border-outline-variant">
              {ageLabel}
            </span>
          )}
          {game.category && (
            <span className="inline-flex items-center px-gutter-sm py-1 rounded-full bg-primary-container/50 text-on-primary-container font-label text-label-sm">
              {game.category}
            </span>
          )}
        </div>

        <Link
          to={`/play/${game.id}`}
          className="ml-auto inline-flex items-center gap-gutter-xs bg-secondary text-on-secondary font-label text-label-sm px-gutter-md py-gutter-sm rounded-full shadow-[0_4px_0_#CA8100] hover:brightness-105 active:translate-y-0.5 active:shadow-[0_2px_0_#CA8100] transition-transform duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-deep-emerald-teal/30"
        >
          <span>{t('home.playButton')}</span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            play_arrow
          </span>
        </Link>
      </div>
    </article>
  );
}
