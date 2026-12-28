import { MapPin, Award, Lock, Users, Globe } from 'lucide-react'
import { t } from '../../i18n'
import { formatDuration, formatKm, formatPace } from '../../utils/format'

const ICONS = { onlyMe: Lock, friends: Users, public: Globe }

// Live preview card reacting in real time to global privacy settings.
export default function PrivacyPreviewCard({ privacy, sampleRun, badgeCount }) {
  const VisIcon = ICONS[privacy.visibility] ?? Users
  const pace = sampleRun && sampleRun.distanceKm > 0 ? sampleRun.durationSec / sampleRun.distanceKm : NaN

  return (
    <div className="space-y-2 rounded-2xl border border-base-300 bg-base-200/80 p-3.5 transition-all duration-300">
      <div className="flex items-center justify-between text-[10px] font-bold tracking-wider uppercase text-base-content/50">
        <span>{t('settings.preview')}</span>
        <span className="inline-flex items-center gap-1">
          <VisIcon size={11} /> {t(`settings.visibility.${privacy.visibility}`)}
        </span>
      </div>
      <p className="text-sm font-bold">{sampleRun?.routeName ?? 'Anello del fiume'}</p>
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
        <span className="font-bold">{sampleRun ? formatKm(sampleRun.distanceKm) : '5,0'} {t('common.km')}</span>
        <span className="text-base-content/70">{sampleRun ? formatDuration(sampleRun.durationSec) : '30:00'}</span>
        {privacy.showPerf ? (
          <>
            <span>{formatPace(pace)} /km</span>
            <span className="text-base-content/70">{sampleRun?.avgHr ?? 150} bpm</span>
          </>
        ) : (
          <span className="italic text-base-content/50">{t('settings.perfHidden')}</span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-base-content/60">
        <span className="inline-flex items-center gap-1">
          <MapPin size={12} />
          {!privacy.showMap
            ? t('settings.mapHidden')
            : privacy.hideEndpoints
              ? t('settings.endpointsMasked')
              : sampleRun?.routeId === 'free'
                ? t('run.freeName')
                : `${sampleRun?.lightingPct ?? 85}% · ${sampleRun?.fountains ?? 2} fontanelle`}
        </span>
        {privacy.showBadges && (
          <span className="inline-flex items-center gap-1">
            <Award size={12} /> {t('friends.badgesVisible', { n: badgeCount })}
          </span>
        )}
      </div>
    </div>
  )
}
