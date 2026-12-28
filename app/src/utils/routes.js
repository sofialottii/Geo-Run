import { ROUTES, USER_PACE_SEC_PER_KM } from '../data/mockData.js'
import { pathLengthKm } from './geo.js'

export const estimateSeconds = (km) => km * USER_PACE_SEC_PER_KM

export function getRoute(id) {
  const route = ROUTES.find((r) => r.id === id)
  if (!route) return null
  const distanceKm = pathLengthKm(route.path)
  return { ...route, distanceKm, estimatedSec: estimateSeconds(distanceKm) }
}

export const togglePreference = (current, next) => current === next ? 'neutral' : next

// Compare the displayed distances, avoiding tiny differences in path geometry.
export function pickRoute(current, draft) {
  const candidates = ROUTES.map(({ id }) => {
    const route = getRoute(id)
    const gap = Math.abs(Math.round(route.distanceKm * 10) - Math.round(draft.distanceKm * 10))
    const changes = {
      lighting: route.lightingPct - current.lightingPct,
      fountains: route.fountains.length - current.fountains.length,
    }
    const missed = Object.keys(changes).filter((key) => {
      const preference = draft[key]
      return (preference === 'more' && changes[key] <= 0) || (preference === 'less' && changes[key] >= 0)
    })
    return { route, gap, changes, missed, sidewalkMiss: draft.sidewalkOnly && route.sidewalkPct < 90 }
  })
  const limit = Math.max(10, Math.min(...candidates.map((item) => item.gap)))
  const eligible = candidates.filter((item) => item.gap <= limit)
  eligible.sort((a, b) =>
    Number(a.sidewalkMiss) - Number(b.sidewalkMiss) ||
    a.missed.length - b.missed.length ||
    a.gap - b.gap ||
    Number(b.route.id === current.id) - Number(a.route.id === current.id))
  return eligible[0]
}
