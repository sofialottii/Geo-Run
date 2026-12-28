import DistanceControl from './DistanceControl'
import { t } from '../i18n'

export default function DailyPreferences({ prefs, onChange }) {
  return (
    <div className="rounded-3xl bg-base-100 px-3 pb-1">
      <div className="mb-1 rounded-3xl bg-base-200 p-2">
        <DistanceControl km={prefs.distanceKm} onChange={distanceKm => onChange({ ...prefs, distanceKm })} />
      </div>
      {['lighting', 'fountains', 'sidewalkOnly'].map(key => (
        <label key={key} className="flex min-h-12 cursor-pointer items-center justify-between gap-3 text-sm font-medium">
          {t('flow.' + key)}
          <input type="checkbox" role="switch" className="toggle toggle-sm toggle-primary" checked={prefs[key]}
            onChange={event => onChange({ ...prefs, [key]: event.target.checked })} />
        </label>
      ))}
    </div>
  )
}
