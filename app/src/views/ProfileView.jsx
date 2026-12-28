import PreferencesView from './PreferencesView'
import { Settings } from 'lucide-react'
import ScreenHeader from '../components/ScreenHeader'
import RouteCard from '../components/ui/RouteCard'
import { BADGES } from '../data/mockData'
import { t } from '../i18n'
import { useAppStore } from '../store/useAppStore'

export default function ProfileView({ historyOnly = false }) {
  const [state] = useAppStore()
  if (!historyOnly && !state.profile) return <PreferencesView setup />
  const earnedBadges = BADGES.filter((b) => state.earnedBadges.includes(b.id))

  return (
    <div className="pb-10">
      <ScreenHeader
        title={t(historyOnly ? 'flow.history' : 'profile.title')}
        backTo="/"
        right={
          <a href="#/settings" className="btn btn-ghost btn-circle size-11" aria-label={t('profile.settings')}>
            <Settings size={22} />
          </a>
        }
      />

      <div className="space-y-6 px-5 pt-4">
        {!historyOnly && <>
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="grid size-20 place-items-center rounded-full bg-primary text-2xl font-extrabold text-primary-content">
            {state.profile.initials}
          </span>
          <h2 className="text-xl font-extrabold">{state.profile.name}</h2>
          <span className="rounded-full bg-base-100 px-3 py-1 text-xs font-semibold shadow-sm">
            {t('profile.friendsCount', { n: state.friends.length })}
          </span>
        </div>

        <section className="space-y-2">
          <h3 className="text-base font-bold">{t('profile.badges')}</h3>
          {!earnedBadges.length ? (
            <p className="rounded-2xl bg-base-100 p-3.5 text-xs text-base-content/55">{t('profile.noBadges')}</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {earnedBadges.map(({ id, icon: Icon }) => (
                <span
                  key={id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-base-300/70 bg-base-100 px-3 py-1.5 text-xs font-semibold shadow-sm"
                >
                  <Icon size={14} /> {t(`badges.${id}`)}
                </span>
              ))}
            </div>
          )}
        </section>

        </>}
        <section className="space-y-2.5">
          <h3 className="text-base font-bold">{t('profile.history')}</h3>
          {state.runs.length === 0 ? (
            <p className="py-4 text-center text-sm text-base-content/55">{t('profile.empty')}</p>
          ) : (
            <ul className="space-y-2">
              {state.runs.map((run) => (
                <li key={run.id}><RouteCard activity={run} /></li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
