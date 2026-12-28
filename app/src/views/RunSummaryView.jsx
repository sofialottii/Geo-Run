import { Check, ArrowRight, Star, Sparkles } from 'lucide-react'
import ScreenHeader from '../components/ScreenHeader'
import RouteMap from '../components/RouteMap'
import BottomSheet from '../components/ui/BottomSheet'
import EnvStatRow from '../components/ui/EnvStatRow'
import { t } from '../i18n'
import { navigate, goBack } from '../router'
import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import { formatDate, formatDuration, formatKm, formatPace } from '../utils/format'
import { getRoute } from '../utils/routes'

function buildInsight(run, previousRuns) {
  previousRuns = previousRuns.filter((item) => item.distanceKm > 0)
  if (!previousRuns.length || run.distanceKm <= 0) return t('summary.aiFirst')
  const pace = (r) => r.durationSec / r.distanceKm
  const avg = previousRuns.reduce((sum, r) => sum + pace(r), 0) / previousRuns.length
  const diff = Math.round(avg - pace(run))
  return t(diff >= 0 ? 'summary.aiFaster' : 'summary.aiSlower', { sec: Math.abs(diff) })
}

export default function RunSummaryView({ activityId }) {
  const [padding, setPadding] = useState(340)
  const [state, actions] = useAppStore()
  const friend = activityId && state.friends.find(f => f.sharedActivities.some(a => a.id === activityId))
  const run = activityId
    ? (friend?.sharedActivities ?? state.runs).find(a => a.id === activityId)
    : state.lastRun

  if (!run || friend?.demoPrivacy?.showMap === false) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-8">
        <p className="font-semibold">{t(activityId ? 'flow.missing' : 'summary.empty')}</p>
        <a href="#/" className="btn btn-primary rounded-2xl">{t('common.goHome')}</a>
      </div>
    )
  }

  const route = getRoute(run.routeId, state.tracks)
  const privacy = friend?.demoPrivacy
  const saved = state.savedRouteIds.includes(run.routeId)

  const saveHome = () => {
    actions.saveLastRun()
    navigate('/', { replace: true })
  }

  return (
    <div className="relative min-h-dvh">
      <RouteMap
        path={run.path ?? route?.path}
        fountains={route?.fountains}
        endMarker
        dark={state.theme === 'georun-dark'}
        paddingBottom={padding}
      />

      <ScreenHeader
        title={friend?.name ?? t(activityId ? 'flow.activity' : 'summary.header')}
        onBack={activityId ? () => goBack() : saveHome}
        closeIcon={!activityId}
        floating
        right={route && (
          <button
            className="btn btn-ghost btn-circle btn-sm min-h-11 min-w-11"
            onClick={() => actions.toggleSavedRoute(run.routeId)}
            aria-label={t('summary.saveRoute')}
          >
            <Star size={20} fill={saved ? 'currentColor' : 'none'} />
          </button>
        )}
      />

      <BottomSheet onHeight={setPadding}>
        <div>
          <p className="text-[10px] font-bold tracking-wider uppercase text-base-content/50">{activityId ? formatDate(run.date) : t('summary.done')}</p>
          <h2 className="text-xl font-extrabold">{run.routeName}</h2>
        </div>

        <dl className={`grid ${run.durationSec == null ? 'grid-cols-1' : 'grid-cols-3'} gap-2 rounded-2xl bg-base-200/80 p-3 text-center`}>
          <div>
            <dd className="text-lg font-extrabold tabular-nums">{formatKm(run.distanceKm)} {t('common.km')}</dd>
            <dt className="text-[10px] text-base-content/55">{t('run.distance')}</dt>
          </div>
          {run.durationSec != null && <>
          <div>
            <dd className="text-lg font-extrabold tabular-nums">{formatDuration(run.durationSec)}</dd>
            <dt className="text-[10px] text-base-content/55">{t('summary.duration')}</dt>
          </div>
          <div>
            <dd className="text-lg font-extrabold tabular-nums">{formatPace(run.durationSec / run.distanceKm)}</dd>
            <dt className="text-[10px] text-base-content/55">{t('run.pace')}</dt>
          </div>
          </>}
        </dl>
        {privacy && <p className="text-center text-sm">
          {privacy.showPerf ? `${run.avgHr} bpm` : t('friends.hiddenStats')}
        </p>}

        {route && <EnvStatRow
          lightingPct={run.lightingPct}
          fountains={run.fountains}
          air={route.air}
          trafficPct={route.trafficPct}
        />}

        {!activityId && <div className="flex items-start gap-2.5 rounded-2xl bg-base-200/80 px-3 py-2.5 text-xs">
          <Sparkles size={15} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-bold">{t('summary.aiTitle')}</p>
            <p className="text-base-content/70">{buildInsight(run, state.runs)}</p>
          </div>
        </div>}

        {run.detour && (
          <div className="flex items-center gap-2.5 rounded-2xl bg-base-200/80 px-3 py-2 text-xs">
            <Check size={16} className="shrink-0" />
            <div>
              <p className="font-bold">{t('summary.detourTitle')}</p>
              <p className="text-base-content/60">{t('summary.detourBody', { km: formatKm(run.extraKm ?? 0) })}</p>
            </div>
          </div>
        )}

        {!route && <p>{t(privacy ? 'friends.privateRoute' : 'flow.short')}</p>}
        {activityId ? route && (
          <button className="btn btn-primary btn-block min-h-12 rounded-2xl" onClick={() => {
            actions.startRun(route.id)
            navigate(`/run/${route.id}`)
          }}>{t('flow.repeat')}</button>
        ) : <button className="btn btn-primary btn-block min-h-12 rounded-2xl" onClick={saveHome}>
          <ArrowRight size={16} /> {t('summary.saveHome')}
        </button>}
      </BottomSheet>
    </div>
  )
}
