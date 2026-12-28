import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { t } from '../../i18n'
import { goBack } from '../../router'
import { sharedActivity } from '../../utils/privacy'
import { getRoute } from '../../utils/routes'
import { formatDate, formatDuration, formatKm, formatPace } from '../../utils/format'
import MiniRouteMap from './MiniRouteMap'
import EnvStatRow from './EnvStatRow'

export default function PrivacyPreviewCard({ state }) {
  const dialog = useRef(null)
  const { privacy } = state
  const run = sharedActivity(state.runs[0], privacy, t('friends.privateTitle'))
  const route = run && getRoute(run.routeId, state.tracks)
  const close = () => goBack('/settings')

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog ref={dialog} aria-labelledby="preview-title" className="privacy-preview modal modal-bottom"
      onCancel={event => { event.preventDefault(); close() }}
      onClick={event => { if (event.target === dialog.current) close() }}>
      <div className="modal-box mx-auto w-full max-w-[430px] space-y-3 rounded-t-3xl p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between">
          <h2 id="preview-title" className="font-bold">{t('settings.preview.' + privacy.visibility)}</h2>
          <button className="btn btn-ghost btn-circle size-11" aria-label={t('nav.close')} onClick={close}><X size={18} /></button>
        </div>
        {!run ? <p>{t(privacy.visibility === 'onlyMe' ? 'settings.private' : 'flow.empty')}</p> : <>
          <div className="flex items-center justify-between text-sm">
            <strong>{state.profile?.name ?? t('common.you')}</strong>
            {privacy.showBadges && <span>{t('friends.badgesVisible', { n: state.earnedBadges.length })}</span>}
          </div>
          {route && <MiniRouteMap path={run.path ?? route.path} fountains={route.fountains} className="mx-auto size-36" />}
          <div>
            <h3 className="text-xl font-bold">{run.routeName}</h3>
            <p>{formatDate(run.date)} · {formatKm(run.distanceKm)} {t('common.km')}</p>
          </div>
          {route && <EnvStatRow lightingPct={route.lightingPct} fountains={route.fountains.length}
            air={route.air} trafficPct={route.trafficPct} />}
          <p className="rounded-xl bg-base-200 p-3 text-sm">{privacy.showPerf
            ? [formatDuration(run.durationSec), formatPace(run.durationSec / run.distanceKm) + ' /km',
              run.avgHr && run.avgHr + ' bpm'].filter(Boolean).join(' · ')
            : t('friends.hiddenStats')}</p>
        </>}
      </div>
    </dialog>
  )
}
