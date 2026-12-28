import { sharedActivity } from './privacy.js'
import { ROUTES } from '../data/mockData.js'
import { getRoute } from './routes.js'

const pick = items => items[Math.floor(Math.random() * items.length)]

export function choosePrivacy(friends) {
  const options = Array.from({ length: 8 }, (_, mask) => ({
    visibility: 'friends', showMap: !!(mask & 1), showPerf: !!(mask & 2), showBadges: !!(mask & 4),
  }))
  const counts = options.map(option => friends.filter(({ demoPrivacy }) =>
    demoPrivacy && Object.keys(option).every(key => demoPrivacy[key] === option[key])).length)
  const min = Math.min(...counts)
  return pick(options.filter((_, i) => counts[i] === min))
}

export function withDemoActivities(friend, friends, privateTitle) {
  const privacy = friend.demoPrivacy ?? choosePrivacy(friends)
  const now = Date.now()
  const pool = [...ROUTES]
  const activities = Array.from({ length: 3 }, (_, i) => {
    const route = getRoute(pool.splice(Math.floor(Math.random() * pool.length), 1)[0].id)
    return sharedActivity({
      id: `${friend.id}-${now}-${friend.sharedActivities.length + i}`,
      date: new Date(now - i * 86400000).toISOString(),
      routeName: route.name, distanceKm: route.distanceKm,
      durationSec: Math.round(route.distanceKm * (300 + Math.random() * 120)),
      avgHr: 135 + Math.floor(Math.random() * 30),
      routeId: route.id, path: route.path, lightingPct: route.lightingPct, fountains: route.fountains.length,
    }, privacy, privateTitle)
  })
  return {
    ...friend, demoPrivacy: privacy, isNew: true,
    badgeCount: friend.badgeCount || 1 + Math.floor(Math.random() * 5),
    sharedActivities: [...activities, ...friend.sharedActivities],
  }
}
