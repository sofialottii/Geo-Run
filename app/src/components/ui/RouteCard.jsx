import { Clock, Star, Sun, Droplets, Car, Lock } from 'lucide-react'
import MiniRouteMap from './MiniRouteMap'
import { t } from '../../i18n'
import { useAppStore } from '../../store/useAppStore'
import { getRoute } from '../../utils/routes'
import { formatKm, formatEstimate, formatDate, formatDuration } from '../../utils/format'

export default function RouteCard({ route, activity, friend, author, today, preview = false }) {
  const [state, actions] = useAppStore()
  const track = friend?.demoPrivacy?.showMap === false ? null : route ?? getRoute(activity.routeId, state.tracks)
  const hiddenMap = (friend || preview) && !track
  const readOnly = preview || hiddenMap
  const saved = track && state.savedRouteIds.includes(track.id)
  const title = author ?? activity?.routeName ?? track?.name
  const subtitle = activity ? formatDate(activity.date)
    : track.savedBy && t('newRun.savedBy', { name: track.savedBy })
  const time = activity
    ? activity.durationSec == null ? t('friends.hiddenStats') : formatDuration(activity.durationSec)
    : '~' + formatEstimate(track.estimatedSec)
  const href = activity && !friend ? `#/activity/${activity.id}` : track && `#/${today ? 'today' : 'route'}/${track.id}`
  const Card = readOnly ? 'div' : 'a'

  return (
    <div className="relative rounded-3xl border border-base-300/70 bg-base-100 shadow-sm">
      <Card href={readOnly ? undefined : href}
        className={`flex items-center gap-3 rounded-3xl py-2.5 pl-3.5 pr-2.5 ${readOnly ? '' : 'motion-safe:transition-transform active:scale-[0.98]'}`}>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-extrabold">{title}</p>
          {subtitle && <p className="truncate text-[11px] leading-3.5 text-base-content/65">{subtitle}</p>}
          <p className="mt-0.5 flex items-center gap-1 text-xs font-medium tabular-nums">
            <Clock size={13} className="shrink-0" />
            {formatKm(activity?.distanceKm ?? track.distanceKm)} {t('common.km')} · {time}
          </p>
          {track && (
            <div className="mt-1 flex flex-wrap gap-1 text-[10px] font-bold">
              {[[Sun, 'lighting', track.lightingPct + '%'], [Droplets, 'fountains', track.fountains.length],
                [Car, 'traffic', track.trafficPct + '%']].map(([Icon, key, value]) => (
                <span key={key} className="inline-flex items-center gap-1 rounded-full bg-secondary px-1.5 py-0.5 text-secondary-content">
                  <Icon size={12} /><span className="sr-only">{t('routes.' + key)}</span>{value}
                </span>
              ))}
            </div>
          )}
        </div>
        {hiddenMap ? <Lock size={18} aria-label={t('friends.privateRoute')} /> : track &&
          <MiniRouteMap path={activity?.path ?? track.path} fountains={track.fountains} className="size-[68px] rounded-2xl" />}
      </Card>
      {track && !preview && (
        <button type="button" onClick={() => actions.toggleSavedRoute(track.id)}
          className="absolute right-0 top-0 grid size-11 place-items-center rounded-full motion-safe:transition-transform active:scale-90"
          aria-pressed={saved} aria-label={t('routes.favorite') + ' · ' + title}>
          <span className={`grid size-7 place-items-center rounded-full shadow-sm ring-2 ring-base-100 motion-safe:transition-colors ${saved ? 'bg-primary text-primary-content' : 'bg-base-100 text-base-content/70'}`}>
            <Star size={15} strokeWidth={2.2} fill={saved ? 'currentColor' : 'none'} />
          </span>
        </button>
      )}
    </div>
  )
}
