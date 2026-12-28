import { Plus, Minus } from 'lucide-react'
import { t } from '../i18n'
import { formatKm, formatEstimate } from '../utils/format'
import { estimateSeconds } from '../utils/routes'

export default function DistanceControl({ km, onChange }) {
  return (
    <div className="flex items-center justify-between text-center">
      <button type="button" className="btn btn-circle size-11" aria-label={t('routes.decrease')} disabled={km <= 2}
        onClick={() => onChange(Math.max(2, km - 0.5))}><Minus /></button>
      <div aria-live="polite">
        <p className="text-xs">{t('routes.distance')}</p>
        <p className="text-2xl font-bold tabular-nums">{formatKm(km)} {t('common.km')}</p>
        <p className="text-sm">≈ {formatEstimate(estimateSeconds(km))}</p>
      </div>
      <button type="button" className="btn btn-circle size-11" aria-label={t('routes.increase')} disabled={km >= 10}
        onClick={() => onChange(Math.min(10, km + 0.5))}><Plus /></button>
    </div>
  )
}
