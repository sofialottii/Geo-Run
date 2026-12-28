import { Activity, ChevronRight, CircleUser } from 'lucide-react'
import ScreenHeader from '../components/ScreenHeader'
import ActivityCard from '../components/ui/ActivityCard'
import { t } from '../i18n'
import { useAppStore } from '../store/useAppStore'
import { formatKm, formatEstimate } from '../utils/format'
import { getRoute } from '../utils/routes'

export default function HomeView() {
  const [state] = useAppStore()
  const route = getRoute(state.routeId)
  const friendLatest = state.friends.flatMap((f) =>
    f.sharedActivities.slice(0, 1).map((a) => ({ ...a, title: f.name, initials: f.initials })),
  )
  const recent = [
    ...friendLatest.slice(0, 2),
    ...state.runs.slice(0, 2).map((r) => ({ ...r, title: t('common.you'), initials: 'T' })),
  ]

  return (
    <div>
      <ScreenHeader
        title={t('app.name')}
        right={
          <a href="#/profile" className="btn btn-ghost btn-circle size-11" aria-label={t('profile.title')}>
            <CircleUser size={26} />
          </a>
        }
      />

      <div className="space-y-6 px-5 pt-2">
        <div className="space-y-1">
          <h2 className="pt-2 text-3xl font-extrabold tracking-tight">{t('home.title')}</h2>
          <p className="text-sm text-base-content/60">{t('app.subtitle')}</p>
        </div>

        <a
          href={`#/route/${route.id}`}
          className="block rounded-3xl bg-primary p-5 text-primary-content shadow-xl transition-transform duration-200 active:scale-[0.98]"
        >
          <div className="flex items-center justify-between">
            <span className="text-base font-bold">{t('home.todayCard')}</span>
            <span className="rounded-full bg-primary-content/15 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase">
              {t('home.status')}
            </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div>
              <p className="text-3xl font-extrabold tabular-nums">{formatKm(route.distanceKm)} {t('common.km')}</p>
              <p className="text-xs opacity-65">{t('home.targetDist')}</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold tabular-nums">{formatEstimate(route.estimatedSec)}</p>
              <p className="text-xs opacity-65">{t('home.maxTime')}</p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-primary-content/15 pt-3 text-sm font-semibold">
            <span>{t('home.openToday')}</span>
            <ChevronRight size={18} />
          </div>
        </a>

        <section className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h3 className="text-lg font-bold">{t('home.recent')}</h3>
            <span className="text-[10px] font-bold tracking-wider uppercase text-base-content/50">{t('home.recentTag')}</span>
          </div>
          <ul className="space-y-2.5">
            {recent.map((item) => {
              const runRoute = item.routeId ? getRoute(item.routeId) : null
              return (
                <ActivityCard
                  key={item.id}
                  title={item.title}
                  initials={item.initials}
                  date={item.date}
                  distanceKm={item.distanceKm}
                  durationSec={item.durationSec}
                  path={item.path ?? runRoute?.path}
                  fountains={runRoute?.fountains}
                />
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}
