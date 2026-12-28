import DailyPreferences from '../components/DailyPreferences'
import { Route, ChevronRight, Lock, Users, Globe, MapPin, Gauge, Award, Moon, Bell, RotateCcw, Eye, Shuffle } from 'lucide-react'
import ScreenHeader from '../components/ScreenHeader'
import PrivacyPreviewCard from '../components/ui/PrivacyPreviewCard'
import { t } from '../i18n'
import { navigate } from '../router'
import { useAppStore } from '../store/useAppStore'
import { formatKm } from '../utils/format'

const audiences = [['onlyMe', Lock], ['friends', Users], ['public', Globe]]
const sharing = [['showMap', MapPin], ['showPerf', Gauge], ['showBadges', Award]]
const row = 'flex min-h-12 w-full items-center gap-2.5 px-3 text-sm font-medium'
const group = 'overflow-hidden rounded-3xl border border-base-300/70 bg-base-100 shadow-sm'

export default function SettingsView({ preview, dailyOpen }) {
  const [state, actions] = useAppStore()
  const { privacy, notifications } = state
  const index = audiences.findIndex(([id]) => id === privacy.visibility)

  function reset(demo) {
    if (!window.confirm(t(demo ? 'flow.demo' : 'flow.clear') + '? ' + t('flow.confirm'))) return
    actions.resetDemoData(demo)
    navigate('/', { replace: true })
  }

  return (
    <div className="pb-6">
      <ScreenHeader title={t('settings.header')} backTo="/profile" />
      <div className="space-y-3 px-5 pt-2">
        <Section icon={Route} title={t('flow.edit')} open={dailyOpen}
          hint={state.preferencesSet && formatKm(state.prefs.distanceKm) + ' km'}>
          <DailyPreferences prefs={state.prefs} onChange={actions.configure} />
          {!state.preferencesSet && <button className="btn btn-block btn-primary min-h-11 rounded-full" onClick={() => actions.configure(state.prefs)}>
            {t('common.save')}
          </button>}
        </Section>
        <Section icon={Lock} title={t('settings.privacySection')} open={!dailyOpen}
          hint={t('settings.visibility.' + privacy.visibility)}>
          <div className="px-2 pb-1">
            <div className="relative grid grid-cols-3 rounded-full border-4 border-base-200 bg-base-200">
              <span aria-hidden="true" className="absolute inset-y-0 w-1/3 rounded-full bg-primary shadow-sm motion-safe:transition-transform"
                style={{ transform: `translateX(${index * 100}%)` }} />
              {audiences.map(([id, Icon], i) => (
                <button key={id} aria-pressed={i === index} onClick={() => actions.updatePrivacy({ visibility: id })}
                  className="relative flex min-h-11 items-center justify-center gap-1 rounded-full text-xs font-bold aria-pressed:text-primary-content">
                  <Icon size={14} /> {t('settings.visibility.' + id)}
                </button>
              ))}
            </div>
          </div>
          {sharing.map(([key, Icon]) => (
            <Toggle key={key} icon={Icon} label={key} checked={privacy[key]} disabled={index === 0}
              onChange={value => actions.updatePrivacy({ [key]: value })} />
          ))}
          <a href="#/settings/preview" className="mx-2 mt-1 flex min-h-11 items-center gap-2.5 rounded-full bg-secondary px-3 text-sm font-bold text-secondary-content motion-safe:active:scale-[0.98]">
            <Eye size={17} /> {t('settings.preview.' + privacy.visibility)}
            <ChevronRight className="ml-auto" size={16} />
          </a>
        </Section>
        <div className={group}>
          <Toggle standalone icon={Moon} label="darkMode" checked={state.theme === 'georun-dark'} onChange={actions.toggleTheme} />
        </div>
        <Section icon={Bell} title={t('settings.notifications')}>
          <Toggle icon={Shuffle} label="autoReroute" checked={notifications.autoReroute}
            onChange={autoReroute => actions.updateNotifications({ autoReroute })} />
          <Toggle icon={Bell} label="runReminders" checked={notifications.runReminders}
            onChange={runReminders => actions.updateNotifications({ runReminders })} />
        </Section>
        <Section icon={RotateCcw} title={t('settings.data')}>
          <button className={row} onClick={() => reset(true)}><RotateCcw size={16} />{t('settings.reset')}</button>
          <button className={row + ' text-error'} onClick={() => reset(false)}><RotateCcw size={16} />{t('flow.clear')}</button>
        </Section>
      </div>
      {preview && <PrivacyPreviewCard state={state} />}
    </div>
  )
}

function Toggle({ standalone, icon: Icon, label, checked, onChange, disabled }) {
  return (
    <label className={row + ' cursor-pointer active:bg-base-200 has-disabled:opacity-50' + (standalone ? ' py-2.5 font-bold' : '')}>
      {standalone ? <SectionIcon icon={Icon} /> : <Icon size={17} className="mx-1.5 text-base-content/70" />}
      <span className="flex-1">{t('settings.' + label)}
        {label === 'showPerf' && <small className="block font-normal">{t('settings.metrics')}</small>}
      </span>
      <input type="checkbox" role="switch" className="toggle toggle-sm toggle-primary" disabled={disabled}
        checked={!disabled && checked} onChange={event => onChange(event.target.checked)} />
    </label>
  )
}

function SectionIcon({ icon: Icon }) {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-secondary-content group-open:bg-primary group-open:text-primary-content motion-safe:transition-colors">
      <Icon size={18} />
    </span>
  )
}

function Section({ icon: Icon, title, hint, open, children }) {
  return (
    <details className={group + ' group'} open={open}>
      <summary className={row + ' py-2.5 cursor-pointer list-none [&::-webkit-details-marker]:hidden'}>
        <SectionIcon icon={Icon} />
        <span className="flex-1 font-bold">{title}</span>
        {hint && <span className="shrink-0 rounded-full bg-base-200 px-2.5 py-1 text-xs font-semibold group-open:hidden">{hint}</span>}
        <ChevronRight className="motion-safe:transition-transform group-open:rotate-90" size={16} />
      </summary>
      <div className="px-1 pb-3">{children}</div>
    </details>
  )
}
