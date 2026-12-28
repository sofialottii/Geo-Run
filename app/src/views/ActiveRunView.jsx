import RunDrawer from '../components/RunDrawer'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ArrowUp, Clock, Shuffle, CornerUpRight } from 'lucide-react'
import RouteMap from '../components/RouteMap'
import { FREE_RUN_CIRCUIT, REROUTE, USER_PACE_SEC_PER_KM } from '../data/mockData'
import { t } from '../i18n'
import { goBack, navigate, protectRun } from '../router'
import { useAppStore } from '../store/useAppStore'
import { formatKm } from '../utils/format'
import { circuitTrace, buildDetour, kmToNextTurn, pathLengthKm, pathUpToKm } from '../utils/geo'
import { getRoute } from '../utils/routes'

const SIM_SPEED = 20 // 1 real s = 20 simulated s
const REROUTE_DELAY_MS = 6000
const RECALC_DURATION_MS = 2200

export default function ActiveRunView({ routeId }) {
  const [state] = useAppStore()
  const isFree = routeId === 'free'
  const route = isFree ? null : getRoute(routeId, state.tracks)
  if (!isFree && !route) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-8">
        <p className="font-semibold">{t('run.noRun')}</p>
        <a href="#/" className="btn btn-primary rounded-2xl">{t('common.goHome')}</a>
      </div>
    )
  }
  return (
    <ActiveRun
      route={route}
      dark={state.theme === 'georun-dark'}
      autoReroute={state.notifications.autoReroute}
    />
  )
}

function ActiveRun({ route, dark, autoReroute }) {
  const free = !route
  const [, actions] = useAppStore()
  const exitDialog = useRef(null)
  const release = useRef(null)
  useEffect(() => {
    release.current = protectRun(() => exitDialog.current.showModal())
    return () => release.current()
  }, [])

  const abandon = () => {
    release.current()
    actions.abandonRun()
    goBack()
  }

  const [elapsedSec, setElapsedSec] = useState(0)
  const [paused, setPaused] = useState(false)
  const [rerouteState, setRerouteState] = useState('idle') // idle | recalculating | rerouted
  const recalcTimerRef = useRef(null)

  const planned = route?.path
  const detour = useMemo(() => planned && buildDetour(planned), [planned])
  const rerouted = rerouteState === 'rerouted'
  const recalculating = rerouteState === 'recalculating'
  const activePath = rerouted ? detour.path : planned
  const totalKm = free ? Infinity : pathLengthKm(activePath)
  const extraKm = rerouted ? Math.max(0, totalKm - pathLengthKm(planned)) : 0
  const distanceKm = Math.min(totalKm, elapsedSec / USER_PACE_SEC_PER_KM)
  const walkedPath = useMemo(() => free
    ? circuitTrace(FREE_RUN_CIRCUIT, distanceKm)
    : pathUpToKm(activePath, distanceKm), [free, activePath, distanceKm])
  const runner = walkedPath.at(-1)
  const arrived = distanceKm >= totalKm
  const nextTurnM = free ? null : Math.round(kmToNextTurn(activePath, distanceKm) * 1000)
  const remainingMin = free ? null : Math.max(0, Math.round(((totalKm - distanceKm) * USER_PACE_SEC_PER_KM) / 60))

  useEffect(() => {
    if (paused || arrived) return
    const id = setInterval(() => setElapsedSec((s) => s + SIM_SPEED), 1000)
    return () => clearInterval(id)
  }, [paused, arrived])

  // Simulates sensor detecting an unexpected street change and auto-recalculating.
  const triggerReroute = useCallback(() => {
    setRerouteState((curr) => {
      if (curr !== 'idle') return curr
      recalcTimerRef.current = setTimeout(() => setRerouteState('rerouted'), RECALC_DURATION_MS)
      return 'recalculating'
    })
  }, [])

  useEffect(() => {
    if (free || arrived || totalKm < 1 || !autoReroute) return
    const id = setTimeout(triggerReroute, REROUTE_DELAY_MS)
    return () => clearTimeout(id)
  }, [free, arrived, totalKm, autoReroute, triggerReroute])

  useEffect(() => () => clearTimeout(recalcTimerRef.current), [])

  const finish = () => {
    actions.finishRun(free ? {
      routeId: 'free',
      routeName: t('run.freeName'),
      distanceKm,
      durationSec: elapsedSec,
      path: walkedPath,
    } : {
      routeId: route.id,
      routeName: route.name,
      distanceKm,
      durationSec: elapsedSec,
      avgHr: 145 + Math.round(Math.random() * 10),
      lightingPct: route.lightingPct,
      fountains: route.fountains.length,
      detour: rerouted,
      extraKm: rerouted ? extraKm : 0,
      path: walkedPath,
    })
    navigate('/summary', { replace: true })
  }

  return (
    <div className="relative min-h-dvh">
      <RouteMap
        path={activePath}
        walkedPath={walkedPath}
        previewPath={recalculating ? detour.path : undefined}
        fountains={route?.fountains}
        runner={runner}
        followRunner
        dark={dark}
      />

      <dialog ref={exitDialog} className="modal" aria-labelledby="leave-title">
        <div className="modal-box max-w-sm space-y-4">
          <h2 id="leave-title" className="text-xl font-bold">{t('run.leave')}</h2>
          <p>{t('run.leaveHint')}</p>
          <button className="btn btn-primary min-h-11 w-full" onClick={() => exitDialog.current.close()}>
            {t('run.continue')}
          </button>
          <button className="btn btn-outline min-h-11 w-full" onClick={abandon}>{t('run.abandon')}</button>
        </div>
      </dialog>

      {/* High-contrast floating top banner (matches A4/fixed/03-05) */}
      <div className="fixed inset-x-0 top-0 z-10 mx-auto max-w-[430px] p-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="flex items-center gap-1 rounded-3xl bg-neutral p-2 text-neutral-content shadow-xl transition-all duration-300">
          <button className="btn btn-ghost btn-circle size-11" aria-label={t('nav.back')} onClick={() => exitDialog.current.showModal()}>
            <ChevronLeft size={22} />
          </button>
          {free ? (
            <div>
              <p className="font-extrabold">{t('run.freeName')}</p>
              <p className="text-xs">{t(paused ? 'run.paused' : 'run.recording')}</p>
            </div>
          ) : (
            <>
              {recalculating ? (
                <span className="loading loading-spinner loading-md shrink-0" />
              ) : (
                <ArrowUp size={28} strokeWidth={2.5} className="shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-extrabold leading-tight">
                  {recalculating
                    ? t('run.recalculating')
                    : t(rerouted ? 'run.detourTurn' : 'run.straight')}
                </p>
                <p className="text-xs opacity-75">
                  {recalculating ? t('run.onStreet', { street: REROUTE.street }) : t('run.ahead', { m: nextTurnM })}
                </p>
              </div>
              {!arrived && totalKm >= 1 && rerouteState === 'idle' && (
                <button
                  className="btn btn-ghost btn-circle btn-sm min-h-11 min-w-11 text-neutral-content/75"
                  onClick={triggerReroute}
                  aria-label={t('run.simulate')}
                  title={t('run.simulate')}
                >
                  <Shuffle size={18} />
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <RunDrawer elapsedSec={elapsedSec} distanceKm={distanceKm} paused={paused}
        onTogglePause={() => setPaused((p) => !p)} onFinish={finish}>
        {rerouted && (
          <div className="flex items-center gap-2.5 rounded-2xl bg-base-200/90 px-3 py-2 text-xs">
            <CornerUpRight size={16} className="shrink-0" />
            <div>
              <p className="font-bold">{t('run.detourActive')}</p>
              <p className="text-base-content/60">{t('run.detourDelta', { km: formatKm(extraKm) })}</p>
            </div>
          </div>
        )}

        {!free && <p className="flex items-center gap-1.5 px-1 text-xs font-medium text-base-content/70">
          <Clock size={13} /> {arrived ? t('run.arrived') : t('run.remaining', { n: remainingMin })}
        </p>}
      </RunDrawer>
    </div>
  )
}
