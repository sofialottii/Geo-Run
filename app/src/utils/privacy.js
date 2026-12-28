// Treat legacy cropped maps as private, never restore the missing endpoints.
export function normalizePrivacy(value) {
  return {
    visibility: value.visibility ?? 'friends',
    showMap: !value.hideEndpoints && (value.map ? value.map === 'full' : value.showMap === true),
    showPerf: value.showPerf === true,
    showBadges: value.showBadges === true,
  }
}

export function sharedActivity(run, privacy, privateTitle) {
  if (!run || privacy.visibility === 'onlyMe') return null
  const { id, date, distanceKm, durationSec, avgHr, routeId, path, lightingPct, fountains } = run
  const title = privacy.showMap ? run.routeName ?? run.title : privateTitle
  return {
    id, date, distanceKm, title, routeName: title,
    ...(privacy.showMap && { routeId, path, lightingPct, fountains }),
    ...(privacy.showPerf && { durationSec, avgHr }),
  }
}
