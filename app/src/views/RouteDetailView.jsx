import { useEffect, useState } from 'react'
import { Clock, Pencil, Play, RefreshCw, Star, Plus, Minus } from 'lucide-react'
import ScreenHeader from '../components/ScreenHeader'
import RouteMap from '../components/RouteMap'
import BottomSheet from '../components/ui/BottomSheet'
import EnvStatRow from '../components/ui/EnvStatRow'
import { t } from '../i18n'
import { navigate } from '../router'
import { useAppStore } from '../store/useAppStore'
import { formatKm, formatEstimate } from '../utils/format'
import { estimateSeconds, getRoute, togglePreference } from '../utils/routes'

function preferenceLabel(draft, key) {
  return t(`routes.${draft[key]}.${key}`)
}

export default function RouteDetailView({ routeId }) {
  const [state, actions] = useAppStore()
  const [feedback, setFeedback] = useState(null)
  const [padding, setPadding] = useState(280)
  const route = getRoute(routeId) ?? getRoute(state.routeId)
  const saved = state.savedRouteIds.includes(route.id)
  const draft = state.routeDraft?.routeId === route.id ? state.routeDraft : null
  const result = feedback?.route.id === route.id ? feedback : null

  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(null), 8000)
    return () => clearTimeout(timer)
  }, [feedback])

  function regenerate() {
    const choice = actions.regenerateRoute()
    setFeedback({ ...choice, draft })
    navigate(`/route/${choice.route.id}`, { replace: true })
  }

  function start() {
    actions.startRun(route.id)
    navigate(`/run/${route.id}`)
  }

  const preferences = draft && ['lighting', 'fountains']
    .filter((key) => draft[key] !== 'neutral')
    .map((key) => preferenceLabel(draft, key))

  return (
    <div className="relative min-h-dvh">
      <RouteMap path={route.path} fountains={route.fountains} dark={state.theme === 'georun-dark'}
        paddingBottom={padding} />
      <ScreenHeader title={t(draft ? 'routes.edit' : 'routes.header')} floating backTo="/"
        onBack={draft ? () => actions.cancelEdit(route.id) : undefined}
        right={!draft && (
          <button className="btn btn-ghost btn-circle size-11" onClick={() => actions.toggleSavedRoute(route.id)}
            aria-label={t('routes.favorite')}>
            <Star size={20} fill={saved ? 'currentColor' : 'none'} />
          </button>
        )}
      />
      <BottomSheet onHeight={setPadding} compact={!!draft}>
        {draft ? (
          <DistanceControl km={draft.distanceKm} onChange={(distanceKm) => actions.updateDraft({ distanceKm })} />
        ) : (
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold">{route.name}</h2>
              <p className="flex items-center gap-1 text-xs font-medium">
                <Clock size={13} />
                {t('routes.estimated', { time: formatEstimate(route.estimatedSec), km: formatKm(route.distanceKm), elev: route.elevationM })}
              </p>
            </div>
            <button className="btn btn-circle size-11 bg-base-200" aria-label={t('routes.edit')}
              onClick={() => { setFeedback(null); actions.editRoute(route) }}>
              <Pencil size={17} />
            </button>
          </div>
        )}
        {draft && <h2 className="text-sm font-bold [@media(max-height:680px)]:sr-only">{t('routes.preferences')}</h2>}
        <EnvStatRow lightingPct={route.lightingPct} fountains={route.fountains.length}
          air={route.air} trafficPct={route.trafficPct} draft={draft}
          changes={result && {
            lighting: result.draft.lighting !== 'neutral' ? result.changes.lighting : 0,
            fountains: result.draft.fountains !== 'neutral' ? result.changes.fountains : 0,
          }}
          onToggle={(key, direction) => actions.updateDraft({ [key]: togglePreference(draft[key], direction) })}
        />
        {draft && (
          <div>
            <p className="text-xs font-medium" aria-live="polite">
              {preferences.join(' · ') || t('routes.hint')}
            </p>
            <label className="mt-1 flex min-h-11 cursor-pointer items-center justify-between gap-2 text-sm font-medium">
              <span>{t('routes.sidewalk')}<small className="block">{t('routes.sidewalkHint')}</small></span>
              <input type="checkbox" className="toggle toggle-primary" checked={draft.sidewalkOnly}
                onChange={(e) => actions.updateDraft({ sidewalkOnly: e.target.checked })} />
            </label>
          </div>
        )}
        {result && <ResultNotice result={result} />}
        <button className="btn btn-primary btn-block min-h-12 rounded-2xl" onClick={draft ? regenerate : start}>
          {draft ? <RefreshCw size={16} /> : <Play size={16} fill="currentColor" />}
          {t(draft ? 'routes.regenerate' : 'routes.start')}
        </button>
      </BottomSheet>
    </div>
  )
}

function DistanceControl({ km, onChange }) {
  return (
    <div className="flex items-center justify-between text-center">
      <button className="btn btn-circle size-11" aria-label={t('routes.decrease')} disabled={km <= 2}
        onClick={() => onChange(Math.max(2, km - 0.5))}><Minus /></button>
      <div aria-live="polite">
        <p className="text-xs">{t('routes.distance')}</p>
        <p className="text-2xl font-bold tabular-nums">{formatKm(km)} {t('common.km')}</p>
        <p className="text-sm">≈ {formatEstimate(estimateSeconds(km))}</p>
      </div>
      <button className="btn btn-circle size-11" aria-label={t('routes.increase')} disabled={km >= 10}
        onClick={() => onChange(Math.min(10, km + 0.5))}><Plus /></button>
    </div>
  )
}

function ResultNotice({ result }) {
  const { route, draft, gap, missed, sidewalkMiss } = result
  const unmet = missed.map((key) => preferenceLabel(draft, key))
  if (sidewalkMiss) unmet.push(t('routes.sidewalk'))
  return (
    <div role="status" className="space-y-1 text-xs">
      <p className="font-bold">{t(route.id === draft.routeId ? 'routes.same' : 'routes.updated')}</p>
      {gap > 0 && <p>{t('routes.gap', { requested: formatKm(draft.distanceKm), actual: formatKm(route.distanceKm) })}</p>}
      {unmet.length > 0 && <p>{t('routes.missed')} · {unmet.join(' · ')}</p>}
    </div>
  )
}
