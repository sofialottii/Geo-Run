import { Play, Route } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { generateRoute } from '../utils/routes'
import { t } from '../i18n'

export default function RunActions() {
  const [state] = useAppStore()
  const destination = state.preferencesSet ? '#/generated/' + generateRoute(state.prefs).id : '#/preferences/start'
  return (
    <div className="space-y-3">
      <a href="#/run/free" className="btn btn-primary btn-block min-h-12 rounded-2xl shadow-md">
        <Play size={16} fill="currentColor" /> {t('newRun.freeRun')}
      </a>
      <a href={destination} className="btn btn-outline btn-block min-h-12 rounded-2xl">
        <Route size={18} /> {t('flow.generate')}
      </a>
    </div>
  )
}
