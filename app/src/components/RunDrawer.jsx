import { useRef, useState } from 'react'
import { ChevronDown, Pause, Play, Square } from 'lucide-react'
import { t } from '../i18n'
import { formatDuration, formatKm, formatPace } from '../utils/format'

export default function RunDrawer({ elapsedSec, distanceKm, paused, onTogglePause, onFinish, children }) {
  const [open, setOpen] = useState(false)
  const handle = useRef(null)
  const start = useRef(null)
  const dragged = useRef(false)

  function begin(event) {
    if (!event.isPrimary || event.button !== 0) return
    dragged.current = false
    start.current = { x: event.clientX, y: event.clientY }
    event.target.setPointerCapture(event.pointerId)
  }

  function end(event) {
    if (!start.current || !event.isPrimary) return
    const dx = event.clientX - start.current.x
    const dy = event.clientY - start.current.y
    start.current = null
    dragged.current = Math.hypot(dx, dy) > 10
    if (Math.abs(dy) >= 32 && Math.abs(dy) > Math.abs(dx)) setOpen(dy < 0)
  }

  function togglePause() {
    onTogglePause()
    setOpen(false)
    handle.current.focus()
  }

  const stats = [
    ['elapsed', formatDuration(elapsedSec)],
    ['distance', `${formatKm(distanceKm)} ${t('common.km')}`],
    ['pace', formatPace(distanceKm ? elapsedSec / distanceKm : NaN)],
  ]

  return (
    <div className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-[430px] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="rounded-3xl border border-base-300/60 bg-base-100/90 px-3 pb-3 shadow-xl backdrop-blur-md">
        <div className="touch-none select-none" onPointerDown={begin} onPointerUp={end}
          onPointerCancel={() => { start.current = null }}>
          <button ref={handle} type="button" aria-expanded={open} aria-controls="run-controls"
            aria-label={t(open ? 'run.hideControls' : 'run.showControls')}
            onClick={(event) => {
              if (!event.detail || !dragged.current) setOpen((value) => !value)
            }}
            className="relative flex min-h-11 w-full items-center justify-center">
            <span className="h-1 w-12 rounded-full bg-base-content/40" />
            <ChevronDown size={18} className={`absolute right-2 motion-safe:transition-transform ${open ? '' : 'rotate-180'}`} />
          </button>
          {paused && <p role="status" className="mb-2 text-center text-sm font-bold">{t('run.paused')}</p>}
          <dl className="grid grid-cols-3 gap-1 rounded-2xl bg-base-200/80 py-3 text-center">
            {stats.map(([key, value]) => (
              <div key={key} className="flex flex-col-reverse">
                <dt className="text-xs">{t(`run.${key}`)}</dt>
                <dd className="text-[clamp(1rem,4.7vw,1.25rem)] font-extrabold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div id="run-controls" inert={!open}
          className={`grid motion-safe:transition-[grid-template-rows,opacity] duration-[250ms] ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
          <div className="min-h-0 overflow-hidden">
            <div className="max-h-[45dvh] space-y-3 overflow-y-auto pt-3">
              {children}
              <div className="grid grid-cols-2 gap-2">
                <button disabled={!open} className="btn btn-outline min-h-12 rounded-2xl px-1" onClick={togglePause}>
                  {paused ? <Play size={16} /> : <Pause size={16} />} {t(paused ? 'run.resume' : 'run.pause')}
                </button>
                <button disabled={!open} className="btn btn-primary min-h-12 rounded-2xl px-1" onClick={onFinish}>
                  <Square size={14} fill="currentColor" /> {t('run.finish')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
