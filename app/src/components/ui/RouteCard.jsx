import { Clock, Star, Sun, Droplets, Car } from 'lucide-react'
import MiniRouteMap from './MiniRouteMap'
import { t } from '../../i18n'
import { formatKm, formatEstimate } from '../../utils/format'

// Compact route card with right-anchored inline SVG mini-map and prominent Lighting / Fountains / Traffic.
export default function RouteCard({ route, saved = false, onToggleSave, href }) {
  return (
    <div className="relative flex items-center gap-3 rounded-2xl border border-base-300/70 bg-base-100 p-3 shadow-sm transition-transform duration-150 active:scale-[0.99]">
      <a href={href} className="min-w-0 flex-1 space-y-2">
        <div className="pr-7">
          <p className="truncate text-sm font-extrabold">{route.name}</p>
          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-base-content/60">
            <Clock size={11} />
            {formatKm(route.distanceKm)} {t('common.km')} · ~{formatEstimate(route.estimatedSec)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
          <span className="inline-flex items-center gap-1 rounded-full bg-base-200 px-2 py-0.5">
            <Sun size={12} /> {route.lightingPct}%
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-base-200 px-2 py-0.5">
            <Droplets size={12} /> {route.fountains.length}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-base-200 px-2 py-0.5">
            <Car size={12} /> {route.trafficPct}%
          </span>
        </div>

        {route.savedBy && (
          <p className="text-[10px] text-base-content/50">{t('newRun.savedBy', { name: route.savedBy })}</p>
        )}
      </a>

      <a href={href} aria-label={route.name} className="shrink-0">
        <MiniRouteMap path={route.path} fountains={route.fountains} className="size-[72px]" />
      </a>

      {onToggleSave && (
        <button
          type="button"
          onClick={onToggleSave}
          className="btn btn-ghost btn-circle btn-xs absolute top-2 right-[88px] size-8"
          aria-label={t('routes.favorite')}
        >
          <Star size={15} fill={saved ? 'currentColor' : 'none'} />
        </button>
      )}
    </div>
  )
}
