import { Sun, Droplets, Car, Wind, Plus, Minus } from 'lucide-react'
import { t } from '../../i18n'

export default function EnvStatRow({ lightingPct, fountains, air, trafficPct, draft, onToggle, changes }) {
  return (
    <div className="grid grid-cols-4 gap-1.5 text-center">
      <MetricPill name="lighting" icon={Sun} value={`${lightingPct}%`} prominent
        preference={draft?.lighting} onToggle={onToggle} delta={changes?.lighting} />
      <MetricPill name="fountains" icon={Droplets} value={fountains} prominent
        preference={draft?.fountains} onToggle={onToggle} delta={changes?.fountains} />
      <MetricPill name="traffic" icon={Car} value={`${trafficPct}%`} />
      <MetricPill name="air" icon={Wind} value={t(`routes.airLevels.${air}`)} />
    </div>
  )
}

function MetricPill({ name, icon: Icon, value, prominent, preference, onToggle, delta }) {
  function control(direction, Symbol) {
    const active = preference === direction
    const atLimit = direction === 'less' ? parseInt(value, 10) === 0
      : name === 'lighting' && parseInt(value, 10) === 100
    return (
      <button disabled={atLimit && !active} type="button" aria-label={t(`routes.${direction}.${name}`)} aria-pressed={active}
        onClick={() => onToggle(name, direction)}
        className={`btn min-h-11 w-full rounded-xl motion-safe:active:scale-95 ${active ? 'btn-primary' : 'btn-ghost'}`}>
        <Symbol size={19} />
      </button>
    )
  }

  return (
    <div className={`flex min-w-0 flex-col items-center justify-center rounded-xl px-1 ${preference ? 'gap-1 py-1' : 'py-2'} ${prominent ? 'bg-base-200 font-bold' : 'bg-base-200/55'}`}>
      {preference && control('more', Plus)}
      <Icon size={13} className="mb-0.5" />
      <span className={prominent ? 'text-sm' : 'text-xs font-bold'}>{value}</span>
      <span className="text-[10px] font-medium">{t(preference && name === 'lighting' ? 'routes.lightShort' : `routes.${name}`)}</span>
      {delta !== undefined && delta !== 0 && (
        <span className="text-[10px]">{delta > 0 && '+'}{delta}{name === 'lighting' && '%'}</span>
      )}
      {preference && control('less', Minus)}
    </div>
  )
}
