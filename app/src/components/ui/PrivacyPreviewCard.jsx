import { Eye } from 'lucide-react'
import { t } from '../../i18n'
import { sharedActivity } from '../../utils/privacy'
import RouteCard from './RouteCard'

export default function PrivacyPreviewCard({ state }) {
  const { privacy } = state
  const run = sharedActivity(state.runs[0], privacy, t('friends.privateTitle'))

  return (
    <section aria-live="polite" className="mx-1 mt-2 space-y-2 rounded-3xl bg-base-200 p-2">
      <div className="flex flex-wrap items-center justify-between gap-1 px-2 pt-1 text-xs">
        <h3 className="flex items-center gap-1.5 font-bold">
          <Eye size={15} /> {t('settings.preview.' + privacy.visibility)}
        </h3>
        {run && privacy.showBadges && (
          <span className="text-base-content/70">{t('friends.badgesVisible', { n: state.earnedBadges.length })}</span>
        )}
      </div>
      {run ? (
        <RouteCard activity={run} author={state.profile?.name ?? t('common.you')} preview />
      ) : (
        <p className="px-2 pb-1 text-sm">{t(privacy.visibility === 'onlyMe' ? 'settings.private' : 'flow.empty')}</p>
      )}
    </section>
  )
}
