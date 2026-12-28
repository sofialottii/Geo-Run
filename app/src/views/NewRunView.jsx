import { useState } from 'react'
import { CircleUser } from 'lucide-react'
import ScreenHeader from '../components/ScreenHeader'
import RouteCard from '../components/ui/RouteCard'
import RunActions from '../components/RunActions'
import { t } from '../i18n'
import { useAppStore } from '../store/useAppStore'
import { getRoute } from '../utils/routes'

const FILTERS = ['all', 'lit']

export default function NewRunView() {
  const [state] = useAppStore()
  const [filter, setFilter] = useState('all')
  const recommended = getRoute(state.routeId, state.tracks)

  const routes = state.savedRouteIds.map(id => getRoute(id, state.tracks))
    .filter(route => route && (filter !== 'lit' || route.lightingPct >= 85))

  return (
    <div>
      <ScreenHeader
        showLogo
        title={t('newRun.header')}
        right={
          <a href="#/profile" className="btn btn-ghost btn-circle size-11" aria-label={t('profile.title')}>
            <CircleUser size={26} />
          </a>
        }
      />

      <div className="space-y-5 px-5 pt-2">
        {recommended && <section className="space-y-2">
          <h2 className="text-xs font-bold tracking-wider uppercase text-base-content/55">{t('newRun.recommended')}</h2>
          <RouteCard route={recommended} today />
        </section>}

        <RunActions />

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">{t('newRun.saved')}</h2>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {FILTERS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`btn btn-sm min-h-11 rounded-full ${filter === id ? 'btn-primary' : 'btn-ghost bg-base-100'}`}
              >
                {t(`newRun.filters.${id}`)}
              </button>
            ))}
          </div>

          {routes.length === 0 ? (
            <p className="py-6 text-center text-sm text-base-content/55">{t(state.savedRouteIds.length ? 'newRun.empty' : 'flow.saved')}</p>
          ) : (
            <div className="space-y-2.5">
              {routes.map((route) => (
                <RouteCard key={route.id} route={route} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
