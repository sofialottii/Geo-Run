const EARTH_RADIUS_KM = 6371
const toRad = (deg) => (deg * Math.PI) / 180

export function haversineKm([lat1, lng1], [lat2, lng2]) {
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h))
}

export function pathLengthKm(path) {
  let total = 0
  for (let i = 1; i < path.length; i++) total += haversineKm(path[i - 1], path[i])
  return total
}

// Point reached after walking `km` along the path (clamped to the end).
export function pointAtKm(path, km) {
  let left = km
  for (let i = 1; i < path.length; i++) {
    const seg = haversineKm(path[i - 1], path[i])
    if (left <= seg) {
      const t = seg === 0 ? 0 : left / seg
      const [a, b] = [path[i - 1], path[i]]
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    }
    left -= seg
  }
  return path[path.length - 1]
}

// Sub-polyline walked up to `km` along the path.
export function pathUpToKm(path, km) {
  const out = [path[0]]
  let left = km
  for (let i = 1; i < path.length; i++) {
    const seg = haversineKm(path[i - 1], path[i])
    if (left <= seg) {
      const t = seg === 0 ? 0 : left / seg
      const [a, b] = [path[i - 1], path[i]]
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
      break
    }
    out.push(path[i])
    left -= seg
  }
  return out
}

// Distance from `km` to the next vertex (= next turn) along the path.
export function kmToNextTurn(path, km) {
  let walked = 0
  for (let i = 1; i < path.length; i++) {
    walked += haversineKm(path[i - 1], path[i])
    if (walked > km) return walked - km
  }
  return 0
}

// Fake "AI" detour: the segment at `fraction` of the route gets blocked and
// is bypassed by a parallel segment shifted `offsetKm` sideways.
export function buildDetour(path, fraction = 0.55, offsetKm = 0.15) {
  const target = pathLengthKm(path) * fraction
  let walked = 0
  let i = 1
  for (; i < path.length - 1; i++) {
    walked += haversineKm(path[i - 1], path[i])
    if (walked >= target) break
  }
  const [a, b] = [path[i - 1], path[i]]
  const kmPerDegLat = 110.57
  const kmPerDegLng = 111.32 * Math.cos(toRad(a[0]))
  const x = (b[1] - a[1]) * kmPerDegLng
  const y = (b[0] - a[0]) * kmPerDegLat
  const norm = Math.hypot(x, y) || 1
  const shift = [(x / norm) * offsetKm / kmPerDegLat, (-y / norm) * offsetKm / kmPerDegLng]
  const a2 = [a[0] + shift[0], a[1] + shift[1]]
  const b2 = [b[0] + shift[0], b[1] + shift[1]]
  return {
    obstacle: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    path: [...path.slice(0, i), a2, b2, ...path.slice(i)],
  }
}

// Keep only completed corners and the current position, even on repeated laps.
export function circuitTrace(circuit, distanceKm) {
  const length = pathLengthKm(circuit)
  if (distanceKm <= 0 || !length) return circuit.slice(0, 1)
  const laps = Math.floor(distanceKm / length)
  const trace = [circuit[0]]
  for (let i = 0; i < laps; i++) trace.push(...circuit.slice(1))
  const remainder = distanceKm - laps * length
  if (remainder > 0) trace.push(...pathUpToKm(circuit, remainder).slice(1))
  return trace
}
