import { FREE_RUN_CIRCUIT } from '../data/mockData.js'
import { pathLengthKm, pathUpToKm } from './geo.js'
import { estimateSeconds, getRoute } from './routes.js'

const sharedRoutes = { 'sf-1': 'grande', 'sf-2': 'giardini', 'af-1': 'ippodromo', 'mf-1': 'centro' }

// Older guided runs stored the planned geometry, including the untravelled tail.
export function recordActivity(run, tracks) {
  const source = getRoute(run.routeId ?? sharedRoutes[run.id], tracks)
  const full = run.path ?? source?.path
  const name = run.routeName ?? run.title
  if (!full || !run.distanceKm || !pathLengthKm(full)) {
    return { ...run, routeName: name, routeId: null }
  }
  const path = pathLengthKm(full) > run.distanceKm + 0.001 ? pathUpToKm(full, run.distanceKm) : full
  const distanceKm = pathLengthKm(path)
  const complete = source && !run.detour && Math.abs(distanceKm - source.distanceKm) < 0.001
  const id = complete ? source.id : 'track-' + run.id
  const points = source?.fountains ?? [FREE_RUN_CIRCUIT[1], FREE_RUN_CIRCUIT[5]]
  const fountains = points.filter(([lat, lng]) =>
    path.some(([y, x]) => Math.abs(lat - y) + Math.abs(lng - x) < 0.00001))
  const lightingPct = source?.lightingPct ?? 88
  if (!complete) tracks[id] = {
    id, name, path, distanceKm, estimatedSec: estimateSeconds(distanceKm), fountains, lightingPct,
    trafficPct: source?.trafficPct ?? 6, air: source?.air ?? 'good',
    sidewalkPct: source?.sidewalkPct ?? 92,
    elevationM: Math.round(distanceKm * (source ? source.elevationM / source.distanceKm : 5)),
  }
  return { ...run, routeName: name, routeId: id, path, lightingPct, fountains: fountains.length }
}
