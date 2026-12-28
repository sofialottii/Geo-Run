import { ROUTES, USER_PACE_SEC_PER_KM } from '../data/mockData.js'
import { haversineKm, pathLengthKm, pointAtKm } from './geo.js'

export const estimateSeconds = (km) => km * USER_PACE_SEC_PER_KM

export function getRoute(id, tracks) {
  if (tracks && Object.hasOwn(tracks, id)) return tracks[id]
  const route = ROUTES.find((r) => r.id === id)
  if (!route) return null
  const distanceKm = pathLengthKm(route.path)
  return { ...route, distanceKm, estimatedSec: estimateSeconds(distanceKm) }
}

export const togglePreference = (current, next) => current === next ? 'neutral' : next

const direction = value => value === 'more' ? 1 : value === 'less' ? -1 : 0
const tenths = km => Math.round(km * 10)

export function routeChanged(current, draft) {
  return tenths(current.distanceKm) !== tenths(draft.distanceKm) ||
    draft.lighting !== 'neutral' || draft.fountains !== 'neutral' ||
    draft.sidewalkOnly !== draft.initialSidewalk
}

// Fit a simulated loop between the original endpoints. For open tracks the
// straight-line distance is the shortest possible route.
function variant(current, draft) {
  const start = current.path[0]
  const end = current.path.at(-1)
  const target = Math.max(draft.distanceKm, haversineKm(start, end) + 0.01)
  const count = Math.max(0, current.fountains.length + direction(draft.fountains))
  const template = ROUTES.reduce((best, r) =>
    Math.abs(pathLengthKm(r.path) - target) < Math.abs(pathLengthKm(best.path) - target) ? r : best)
  const length = pathLengthKm(template.path)
  const segments = Math.max(12, count + 1)
  const angle = ((current.rotation ?? 0) + 25) % 360
  const rad = angle * Math.PI / 180
  const longitudeScale = Math.cos(start[0] * Math.PI / 180)
  const offsets = Array.from({ length: segments - 1 }, (_, i) => {
    const t = (i + 1) / segments
    const [lat, lng] = pointAtKm(template.path, t * length)
    const x = lat - template.path[0][0]
    const y = (lng - template.path[0][1]) * longitudeScale
    return [x * Math.cos(rad) - y * Math.sin(rad),
      (x * Math.sin(rad) + y * Math.cos(rad)) / longitudeScale]
  })
  const build = scale => [start, ...offsets.map((offset, i) =>
    start.map((v, j) => v + (end[j] - v) * (i + 1) / segments + offset[j] * scale)), end]
  let low = 0
  let high = 4 * target / length
  for (let i = 0; i < 20; i++) {
    const mid = (low + high) / 2
    if (pathLengthKm(build(mid)) < target) low = mid
    else high = mid
  }
  const path = build(high)
  const distanceKm = pathLengthKm(path)
  const fountains = Array.from({ length: count }, (_, i) => path[Math.round(segments * (i + 1) / (count + 1))])
  return {
    id: 'variant-' + (crypto.randomUUID?.() ?? Date.now()),
    name: current.name, rotation: angle,
    path, distanceKm, estimatedSec: estimateSeconds(distanceKm), fountains,
    lightingPct: Math.max(0, Math.min(100, current.lightingPct + 7 * direction(draft.lighting))),
    sidewalkPct: draft.sidewalkOnly ? Math.max(90, current.sidewalkPct) : current.sidewalkPct,
    trafficPct: template.trafficPct, air: template.air,
    elevationM: Math.round(template.elevationM * distanceKm / length),
  }
}

export function pickRoute(current, draft) {
  const gap = route => Math.abs(tenths(route.distanceKm) - tenths(draft.distanceKm))
  const matches = (delta, preference) => !direction(preference) || delta * direction(preference) > 0
  const route = ROUTES.map(r => getRoute(r.id)).filter(r =>
    r.id !== current.id && Math.abs(r.distanceKm - draft.distanceKm) <= 0.3 &&
    haversineKm(current.path[0], r.path[0]) < 0.001 &&
    haversineKm(current.path.at(-1), r.path.at(-1)) < 0.001 &&
    matches(r.lightingPct - current.lightingPct, draft.lighting) &&
    matches(r.fountains.length - current.fountains.length, draft.fountains) &&
    (!draft.sidewalkOnly || r.sidewalkPct >= 90)
  ).sort((a, b) => gap(a) - gap(b))[0] ?? variant(current, draft)
  return {
    route, gap: gap(route),
    changes: {
      lighting: route.lightingPct - current.lightingPct,
      fountains: route.fountains.length - current.fountains.length,
    },
  }
}

export function dailyRouteId(state, now = new Date()) {
  if (!state.profile) return null
  return state.routeDay === now.toDateString() ? state.routeId : generateRoute(state.prefs).id
}

export function generateRoute(prefs) {
  const candidates = ROUTES.map(({ id }) => {
    const route = getRoute(id)
    const gap = Math.abs(Math.round(route.distanceKm * 10) - Math.round(prefs.distanceKm * 10))
    const misses = Number(!!prefs.lighting && route.lightingPct < 85) +
      Number(!!prefs.fountains && route.fountains.length < 2)
    return { route, gap, misses, sidewalkMiss: !!prefs.sidewalkOnly && route.sidewalkPct < 90 }
  })
  const limit = Math.max(10, Math.min(...candidates.map(item => item.gap)))
  return candidates.filter(item => item.gap <= limit).sort((a, b) =>
    Number(a.sidewalkMiss) - Number(b.sidewalkMiss) || a.misses - b.misses || a.gap - b.gap)[0].route
}
