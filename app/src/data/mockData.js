// Pre-stored demo data around Cesena (FC). Distances computed from `path`.
import { Flame, ShieldCheck, Lightbulb, Droplets, Medal, Compass } from 'lucide-react'

export const USER_PACE_SEC_PER_KM = 360

export const USER = {
  name: 'Giulia Rossi',
  initials: 'T',
}

// Demo movement only. This loop is never offered as a planned route.
export const FREE_RUN_CIRCUIT = [
  [44.1400, 12.2470], [44.1411, 12.2486], [44.1418, 12.2479],
  [44.1429, 12.2496], [44.1441, 12.2478], [44.1436, 12.2468],
  [44.1442, 12.2456], [44.1426, 12.2439], [44.1400, 12.2470],
]

export const ROUTES = [
  {
    id: 'giardini',
    name: 'Giro dei Giardini',
    lightingPct: 90,
    sidewalkPct: 95,
    trafficPct: 5,
    elevationM: 20,
    air: 'excellent',
    savedBy: 'Sara',
    path: [[44.14, 12.247], [44.14, 12.25393], [44.13584, 12.25531], [44.13307, 12.24977], [44.13376, 12.24284], [44.13792, 12.24146], [44.14, 12.247]],
    fountains: [[44.13584, 12.25531], [44.13376, 12.24284]],
  },
  {
    id: 'centro',
    name: 'Centro e Rocca',
    lightingPct: 95,
    sidewalkPct: 100,
    trafficPct: 12,
    elevationM: 45,
    air: 'good',
    path: [[44.14, 12.247], [44.13642, 12.24163], [44.13284, 12.23626], [44.13105, 12.23269], [44.13463, 12.22732], [44.14, 12.22911], [44.14179, 12.23626], [44.14, 12.247]],
    fountains: [[44.13284, 12.23626], [44.13463, 12.22732], [44.14179, 12.23626]],
  },
  {
    id: 'ippodromo',
    name: 'Anello del fiume',
    lightingPct: 85,
    sidewalkPct: 92,
    trafficPct: 3,
    elevationM: 15,
    air: 'excellent',
    savedBy: 'Anna',
    path: [[44.14, 12.247], [44.14363, 12.25244], [44.14725, 12.25969], [44.15088, 12.26513], [44.14725, 12.27056], [44.14181, 12.26875], [44.13819, 12.2615], [44.13819, 12.25425], [44.14, 12.247]],
    fountains: [[44.14725, 12.25969], [44.14181, 12.26875]],
  },
  {
    id: 'savio',
    name: 'Lungo Savio',
    lightingPct: 55,
    sidewalkPct: 70,
    trafficPct: 4,
    elevationM: 10,
    air: 'excellent',
    path: [[44.14, 12.247], [44.14507, 12.24193], [44.15015, 12.23347], [44.15522, 12.22671], [44.15015, 12.22164], [44.14338, 12.22333], [44.13831, 12.2284], [44.13662, 12.23685], [44.14, 12.247]],
    fountains: [[44.15015, 12.22164]],
  },
  {
    id: 'grande',
    name: 'Grande giro di Cesena',
    lightingPct: 65,
    sidewalkPct: 80,
    trafficPct: 18,
    elevationM: 100,
    air: 'good',
    path: [[44.14, 12.247], [44.14602, 12.25001], [44.15054, 12.25754], [44.14903, 12.26657], [44.14151, 12.26958], [44.13398, 12.26506], [44.12946, 12.25603], [44.12796, 12.24399], [44.13247, 12.23496], [44.13849, 12.23797], [44.14, 12.247]],
    fountains: [[44.15054, 12.25754], [44.13398, 12.26506], [44.13247, 12.23496]],
  },
]

export const DEFAULT_PREFS = {
  routeId: 'ippodromo',
  sidewalkOnly: false,
}

export const DEFAULT_SETTINGS = {
  privacy: {
    visibility: 'friends', // 'onlyMe' | 'friends' | 'public'
    showMap: true,
    showPerf: true,
    hideEndpoints: false,
    showBadges: true,
  },
  notifications: {
    autoReroute: true,
    runReminders: false,
  },
}

export const REROUTE = {
  street: 'Via del Parco',
}

// Lightweight gamification pills (displayed in Profile/FriendProfile, governed by Settings privacy).
export const BADGES = [
  { id: 'streak-3', icon: Flame, earns: (_run, runs) => runs.length >= 3 },
  { id: 'safe-detour', icon: ShieldCheck, earns: (run) => run.detour },
  { id: 'well-lit', icon: Lightbulb, earns: (run) => run.lightingPct >= 85 },
  { id: 'hydrated', icon: Droplets, earns: (run) => run.fountains >= 2 },
  { id: 'five-k', icon: Medal, earns: (run) => run.distanceKm >= 5 },
  { id: 'explorer', icon: Compass, earns: (_run, runs) => new Set(runs.map((r) => r.routeId)).size >= 4 },
]

export const SEED_EARNED_BADGES = ['streak-3', 'well-lit']
export const SEED_SAVED_ROUTE_IDS = ['giardini', 'ippodromo']

export const SEED_RUNS = [
  { id: 'seed-1', routeId: 'giardini', routeName: 'Giro dei Giardini', date: '2026-12-21T07:10:00', distanceKm: 3.1, durationSec: 1125, avgHr: 148, lightingPct: 90, fountains: 2, detour: false },
  { id: 'seed-2', routeId: 'ippodromo', routeName: 'Anello del fiume', date: '2026-12-18T18:05:00', distanceKm: 5.0, durationSec: 1875, avgHr: 152, lightingPct: 85, fountains: 2, detour: false },
]

export const SEED_FRIENDS = [
  {
    id: 'sara',
    name: 'Sara Verdi',
    initials: 'S',
    badgeCount: 3,
    isNew: true,
    sharedActivities: [
      { id: 'sf-1', title: 'Giro montagna', date: '2026-12-19T09:15:00', distanceKm: 7.0, durationSec: 3066 },
      { id: 'sf-2', title: 'Giro dei Giardini', date: '2026-12-15T18:20:00', distanceKm: 3.1, durationSec: 1090 },
    ],
  },
  {
    id: 'anna',
    name: 'Anna Bianchi',
    initials: 'A',
    badgeCount: 2,
    isNew: true,
    sharedActivities: [
      { id: 'af-1', title: 'Anello del fiume', date: '2026-12-20T08:00:00', distanceKm: 4.5, durationSec: 1652 },
    ],
  },
  {
    id: 'marco',
    name: 'Marco Neri',
    initials: 'M',
    badgeCount: 1,
    isNew: false,
    sharedActivities: [
      { id: 'mf-1', title: 'Centro e Rocca', date: '2026-12-17T07:45:00', distanceKm: 4.2, durationSec: 1540 },
    ],
  },
]
