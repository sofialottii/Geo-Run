import { useState } from 'react'
import { Settings } from 'lucide-react'
import ScreenHeader from '../components/ScreenHeader'
import DailyPreferences from '../components/DailyPreferences'
import { t } from '../i18n'
import { useAppStore } from '../store/useAppStore'
import { generateRoute } from '../utils/routes'
import { navigate } from '../router'

export default function PreferencesView({ setup = false, startAfterSave = false }) {
  const [state, actions] = useAppStore()
  const [name, setName] = useState(state.profile?.name ?? '')
  const [prefs, setPrefs] = useState(state.prefs)
  const title = setup ? 'flow.setup' : 'flow.edit'
  const showPreferences = !setup || !state.preferencesSet

  function submit(event) {
    event.preventDefault()
    if (setup && !name.trim()) return
    actions.configure(prefs, setup ? name.trim() : undefined)
    if (startAfterSave) navigate('/generated/' + generateRoute(prefs).id, { replace: true })
  }

  return (
    <div>
      <ScreenHeader title={t(title)} backTo="/" right={setup && (
        <a href="#/settings" className="btn btn-ghost btn-circle size-11" aria-label={t('profile.settings')}>
          <Settings size={22} />
        </a>
      )} />
      <form className="space-y-5 px-5 py-4" onSubmit={submit}>
        {setup && <label className="block font-semibold">{t('flow.name')}
          <input required autoComplete="name" className="input mt-2 h-12 w-full rounded-full"
            value={name} onChange={event => setName(event.target.value)} />
        </label>}
        {showPreferences && <DailyPreferences prefs={prefs} onChange={setPrefs} />}
        <button disabled={setup && !name.trim()} className="btn btn-primary btn-block min-h-12 rounded-full">
          {t(startAfterSave ? 'flow.continue' : 'common.save')}
        </button>
      </form>
    </div>
  )
}
